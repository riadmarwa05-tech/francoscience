<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PaymentApprovedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public string $planName,
        public string $activationLink,
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Votre paiement a été validé - FrancoScience')
            ->greeting('Bonjour '.($notifiable->first_name ?? 'Parent').',')
            ->line('Votre paiement pour l\'offre **'.$this->planName.'** a été validé par notre équipe.')
            ->line('Votre abonnement est maintenant **actif**. Vos enfants peuvent accéder à leur espace de cours.')
            ->action('Accéder à mon espace', $this->activationLink)
            ->salutation('L\'équipe FrancoScience');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'plan_name' => $this->planName,
            'activation_link' => $this->activationLink,
        ];
    }
}
