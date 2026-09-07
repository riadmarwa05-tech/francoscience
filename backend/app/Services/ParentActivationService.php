<?php

namespace App\Services;

use App\Enums\ParentProfileStatus;
use App\Enums\UserStatus;
use App\Models\AccountInvitation;
use App\Models\ParentProfile;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;

class ParentActivationService
{
    /**
     * Active le compte parent après validation du token.
     * Marque l'invitation comme acceptée, définit le mot de passe,
     * et passe le user en status 'active'.
     * Les élèves restent 'inactive' jusqu'à validation du paiement.
     */
    public function activate(ParentProfile $parent, string $email, string $password, AccountInvitation $invitation): User
    {
        // Vérifie que l'email correspond
        if ($parent->user->email !== $email) {
            throw new \InvalidArgumentException('Email incorrect.');
        }

        $deliveryChannel = $invitation->delivery_channel;

        return DB::transaction(function () use ($parent, $password, $invitation, $deliveryChannel): User {
            // 1. Active l'utilisateur
            $user = $parent->user;
            $user->update([
                'password' => Hash::make($password),
                'status' => UserStatus::Active,
                'password_changed_at' => now(),
                'email_verified_at' => $deliveryChannel === 'email' ? now() : $user->email_verified_at,
                'phone_verified_at' => $deliveryChannel === 'phone' || $deliveryChannel === 'whatsapp' ? now() : $user->phone_verified_at,
            ]);

            // 2. Marque l'invitation comme acceptée
            $invitation->update([
                'status' => 'accepted',
                'accepted_at' => now(),
            ]);

            $parent->update(['status' => ParentProfileStatus::Active]);

            // 3. Les élèves restent 'inactive' jusqu'à validation du paiement admin
            // Ne pas activer les étudiants ici

            Log::info('Compte parent activé', [
                'user_id' => $user->id,
                'parent_id' => $parent->id,
                'delivery_channel' => $deliveryChannel,
            ]);

            return $user;
        });
    }
}
