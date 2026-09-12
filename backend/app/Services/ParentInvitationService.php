<?php

namespace App\Services;

use App\Enums\ParentProfileStatus;
use App\Models\AccountInvitation;
use App\Models\InvitationTemplate;
use App\Models\ParentProfile;
use App\Notifications\CustomInvitationEmail;
use App\Notifications\ParentInvitationEmail;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ParentInvitationService
{
    private const TOKEN_TTL_DAYS = 7;

    /**
     * Génère et envoie l'invitation d'activation au parent.
     * Supporte les templates et le contenu personnalisé.
     *
     * @return string|null Le lien d'activation si l'email a été envoyé, sinon null.
     */
    public function sendInvitation(
        ParentProfile $parent,
        array $channels = ['email'],
        ?int $templateId = null,
        ?string $customSubject = null,
        ?string $customBody = null,
    ): ?string {
        if (empty($parent->user?->email)) {
            throw new \InvalidArgumentException('Une adresse email est requise pour envoyer une invitation.');
        }

        $token = Str::random(64);
        $expiresAt = now()->addDays(self::TOKEN_TTL_DAYS);
        $deliveryChannel = 'email';
        $destination = $parent->user->email;

        // 1. Crée l'invitation avec status 'pending'
        $invitation = AccountInvitation::create([
            'user_id' => $parent->user_id,
            'created_by_user_id' => request()->user()?->id,
            'delivery_channel' => $deliveryChannel,
            'destination' => $destination ?? 'unknown',
            'token_hash' => Hash::make($token),
            'token_lookup_hash' => hash('sha256', $token),
            'status' => 'pending',
            'expires_at' => $expiresAt,
        ]);

        // 2. Met à jour le profil parent en 'invited' UNIQUEMENT pour l'invitation d'inscription (template par défaut)
        // Les autres invitations (relances, etc.) ne changent pas le statut
        $template = $templateId ? InvitationTemplate::find($templateId) : null;
        $isRegistrationInvitation = $template && $template->name === "Invitation d'inscription (Défaut)";

        // Change status to 'invited' if this is a registration invitation OR if the parent hasn't been invited yet
        $shouldInvite = $isRegistrationInvitation || in_array($parent->status, [
            ParentProfileStatus::ToContact,
            ParentProfileStatus::CallbackScheduled,
            ParentProfileStatus::NotInterested,
        ], true);

        $activationLink = config('app.frontend_url')."/auth/activate/{$token}";

        // 3. Resolve template content if template_id is provided
        $resolvedSubject = $customSubject;
        $resolvedBody = $customBody;
        if ($template) {
            $firstName = $parent->user->first_name ?? 'Parent';
            $resolvedSubject = $resolvedSubject ?? $template->renderSubject($firstName);
            $resolvedBody = $resolvedBody ?? $template->render($firstName, $activationLink);
        }

        // 4. Envoie selon le canal
        $emailSent = false;
        $emailSubject = null;
        $emailBody = null;
        if (in_array('email', $channels) && $parent->user->email) {
            $emailSent = $this->sendEmailInvitation($parent, $activationLink, $resolvedSubject, $resolvedBody);
            $emailSubject = $resolvedSubject;
            $emailBody = $resolvedBody;
        }

        // 5. Met à jour l'invitation en 'sent' si au moins un canal a réussi
        $updateData = [
            'status' => $emailSent ? 'sent' : 'failed',
            'sent_at' => $emailSent ? now() : null,
            'subject' => $emailSubject,
            'body' => $emailBody,
            'template_name' => $templateId ? ($template->name ?? null) : null,
        ];
        $invitation->update($updateData);

        if ($emailSent && $shouldInvite) {
            $parent->update([
                'status' => ParentProfileStatus::Invited,
                'invited_at' => now(),
            ]);
        }

        Log::info('Invitation envoyée', [
            'parent_id' => $parent->id,
            'invitation_id' => $invitation->id,
            'channels' => $channels,
            'template_id' => $templateId,
            'email_sent' => $emailSent,
            'expires_at' => $expiresAt,
        ]);

        return $emailSent ? $activationLink : null;
    }

    private function sendEmailInvitation(ParentProfile $parent, string $link, ?string $subject = null, ?string $body = null): bool
    {
        if ($this->shouldSimulateEmail()) {
            Log::info('Invitation email simulée', [
                'parent_id' => $parent->id,
                'destination' => $parent->user->email,
                'reason' => 'Resend non configuré pour une livraison réelle.',
            ]);

            return true;
        }

        try {
            if ($subject && $body) {
                $parent->user->notify(new CustomInvitationEmail($subject, $body, $link));
            } else {
                $parent->user->notify(new ParentInvitationEmail($link));
            }

            return true;
        } catch (\Throwable $e) {
            Log::error('Erreur envoi email invitation', [
                'parent_id' => $parent->id,
                'error' => $e->getMessage(),
            ]);

            return false;
        }
    }

    private function shouldSimulateEmail(): bool
    {
        $mode = config('services.resend.delivery_mode', 'auto');

        if ($mode === 'simulate') {
            return true;
        }

        if ($mode === 'real') {
            return false;
        }

        $fromAddress = (string) config('mail.from.address');

        return config('mail.default') !== 'resend'
            || blank(config('services.resend.key'))
            || str_ends_with(strtolower($fromAddress), '@resend.dev');
    }

    /**
     * Valide un token d'invitation
     */
    public function validateInvitationToken(string $token): ?ParentProfile
    {
        $invitation = $this->getInvitationFromToken($token);

        return $invitation?->user?->parentProfile;
    }

    /**
     * Valide un token d'invitation et retourne l'invitation elle-même
     * via un lookup indexé par hash (O(1) au lieu de O(n)).
     */
    public function getInvitationFromToken(string $token): ?AccountInvitation
    {
        $lookupHash = hash('sha256', $token);

        return AccountInvitation::where('token_lookup_hash', $lookupHash)
            ->where('expires_at', '>', now())
            ->whereIn('status', ['pending', 'sent'])
            ->first();
    }

    /**
     * Vérifie si un token est encore valide (sans le consommer)
     */
    public function isTokenValid(string $token): bool
    {
        return $this->validateInvitationToken($token) !== null;
    }
}
