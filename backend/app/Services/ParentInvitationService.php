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
     */
    public function sendInvitation(
        ParentProfile $parent,
        array $channels = ['email'],
        ?int $templateId = null,
        ?string $customSubject = null,
        ?string $customBody = null,
    ): string {
        $token = Str::random(64);
        $expiresAt = now()->addDays(self::TOKEN_TTL_DAYS);
        $deliveryChannel = 'email';
        $destination = $parent->user->email;

        if (in_array('whatsapp', $channels) && ! empty($parent->user->phone)) {
            $deliveryChannel = 'whatsapp';
            $destination = $parent->user->phone;
        } elseif (in_array('sms', $channels) && ! empty($parent->user->phone)) {
            $deliveryChannel = 'sms';
            $destination = $parent->user->phone;
        }

        // 1. Crée l'invitation avec status 'pending'
        $invitation = AccountInvitation::create([
            'user_id' => $parent->user_id,
            'created_by_user_id' => request()->user()?->id,
            'delivery_channel' => $deliveryChannel,
            'destination' => $destination ?? 'unknown',
            'token_hash' => Hash::make($token),
            'status' => 'pending',
            'expires_at' => $expiresAt,
        ]);

        // 2. Met à jour le profil parent en 'invited' UNIQUEMENT pour l'invitation d'inscription (template par défaut)
        // Les autres invitations (relances, etc.) ne changent pas le statut
        $template = $templateId ? InvitationTemplate::find($templateId) : null;
        $isRegistrationInvitation = $template && $template->name === "Invitation d'inscription (Défaut)";
        
        // Change status to 'invited' if this is a registration invitation OR if the parent hasn't been invited yet
        $shouldInvite = $isRegistrationInvitation || in_array($parent->status, [ParentProfileStatus::PendingActivation, ParentProfileStatus::Contacted]);
        
        if ($shouldInvite) {
            $parent->update([
                'status' => ParentProfileStatus::Invited,
                'invited_at' => now(),
            ]);
        }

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

        $whatsappSent = false;
        if (in_array('whatsapp', $channels) && $parent->user->phone) {
            $whatsappSent = $this->sendWhatsAppInvitation($parent, $activationLink, $resolvedBody);
        }

        $smsSent = false;
        if (in_array('sms', $channels) && $parent->user->phone) {
            $smsSent = $this->sendSmsInvitation($parent, $activationLink, $resolvedBody);
        }

        // 5. Met à jour l'invitation en 'sent' si au moins un canal a réussi
        $updateData = [
            'status' => ($emailSent || $whatsappSent || $smsSent) ? 'sent' : 'failed',
            'sent_at' => ($emailSent || $whatsappSent || $smsSent) ? now() : null,
            'subject' => $emailSubject,
            'body' => $emailBody,
            'template_name' => $templateId ? ($template->name ?? null) : null,
        ];
        $invitation->update($updateData);

        Log::info('Invitation envoyée', [
            'parent_id' => $parent->id,
            'invitation_id' => $invitation->id,
            'channels' => $channels,
            'template_id' => $templateId,
            'email_sent' => $emailSent,
            'whatsapp_sent' => $whatsappSent,
            'sms_sent' => $smsSent,
            'expires_at' => $expiresAt,
        ]);

        return $activationLink;
    }

    private function sendEmailInvitation(ParentProfile $parent, string $link, ?string $subject = null, ?string $body = null): bool
    {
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

    private function sendWhatsAppInvitation(ParentProfile $parent, string $link, ?string $body = null): bool
    {
        try {
            // TODO: Intégrer API WhatsApp (Twilio, 360dialog, etc.)
            // Pour l'instant, log seulement
            Log::info('WhatsApp invitation (simulé)', [
                'to' => $parent->user->phone,
                'link' => $link,
                'body' => $body,
            ]);

            return true;
        } catch (\Throwable $e) {
            Log::error('Erreur envoi WhatsApp', [
                'parent_id' => $parent->id,
                'error' => $e->getMessage(),
            ]);

            return false;
        }
    }

    private function sendSmsInvitation(ParentProfile $parent, string $link, ?string $body = null): bool
    {
        try {
            // TODO: Intégrer API SMS (Twilio, Vonage, etc.)
            // Pour l'instant, log seulement
            Log::info('SMS invitation (simulé)', [
                'to' => $parent->user->phone,
                'link' => $link,
                'body' => $body,
            ]);

            return true;
        } catch (\Throwable $e) {
            Log::error('Erreur envoi SMS', [
                'parent_id' => $parent->id,
                'error' => $e->getMessage(),
            ]);

            return false;
        }
    }

    /**
     * Valide un token d'invitation
     */
    public function validateInvitationToken(string $token): ?ParentProfile
    {
        $invitations = AccountInvitation::where('expires_at', '>', now())
            ->whereIn('status', ['pending', 'sent'])
            ->get();

        foreach ($invitations as $invitation) {
            if (Hash::check($token, $invitation->token_hash)) {
                return $invitation->user->parentProfile;
            }
        }

        return null;
    }

    /**
     * Valide un token d'invitation et retourne l'invitation elle-même
     */
    public function getInvitationFromToken(string $token): ?AccountInvitation
    {
        $invitations = AccountInvitation::where('expires_at', '>', now())
            ->whereIn('status', ['pending', 'sent'])
            ->get();

        foreach ($invitations as $invitation) {
            if (Hash::check($token, $invitation->token_hash)) {
                return $invitation;
            }
        }

        return null;
    }

    /**
     * Vérifie si un token est encore valide (sans le consommer)
     */
    public function isTokenValid(string $token): bool
    {
        return $this->validateInvitationToken($token) !== null;
    }
}
