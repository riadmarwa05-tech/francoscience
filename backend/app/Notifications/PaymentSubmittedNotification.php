<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PaymentSubmittedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public string $parentName,
        public string $planName,
        public int $subscriptionId,
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Nouveau justificatif de paiement - FrancoScience')
            ->greeting('Bonjour '.($notifiable->first_name ?? 'Administrateur').',')
            ->line('Le parent **'.$this->parentName.'** a soumis un justificatif de paiement pour l\'offre **'.$this->planName.'**.')
            ->action('Voir le paiement', url("/admin/prospects?subscription_id={$this->subscriptionId}"))
            ->salutation('FrancoScience Admin');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'parent_name' => $this->parentName,
            'plan_name' => $this->planName,
            'subscription_id' => $this->subscriptionId,
            'message' => 'Nouveau justificatif de paiement soumis',
        ];
    }
}
