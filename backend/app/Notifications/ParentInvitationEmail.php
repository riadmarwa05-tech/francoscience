<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ParentInvitationEmail extends Notification
{

    public function __construct(
        public string $activationLink,
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Votre invitation FrancoScience - Activez votre compte')
            ->greeting('Bonjour '.($notifiable->first_name ?? 'Parent').',')
            ->line('Un conseiller pédagogique FrancoScience vous a invité à créer votre espace parent.')
            ->line('Cliquez sur le bouton ci-dessous pour définir votre mot de passe et accéder à votre tableau de bord :')
            ->action('Activer mon compte', $this->activationLink)
            ->line('Ce lien expire dans 7 jours.')
            ->line('Si vous n\'êtes pas à l\'origine de cette demande, ignorez cet email.')
            ->salutation('L\'équipe FrancoScience');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'activation_link' => $this->activationLink,
        ];
    }
}
