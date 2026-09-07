<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PaymentRejectedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public string $planName,
        public string $reason,
        public string $dashboardLink,
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $mail = (new MailMessage)
            ->subject('Votre paiement a été rejeté - FrancoScience')
            ->greeting('Bonjour '.($notifiable->first_name ?? 'Parent').',')
            ->line('Votre paiement pour l\'offre **'.$this->planName.'** a été rejeté par notre équipe.')
            ->line('Raison : '.$this->reason)
            ->line('Vous pouvez soumettre une nouvelle preuve de paiement depuis votre tableau de bord.');

        if ($this->dashboardLink) {
            $mail->action('Retourner à mon espace', $this->dashboardLink);
        }

        return $mail->salutation('L\'équipe FrancoScience');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'plan_name' => $this->planName,
            'reason' => $this->reason,
            'dashboard_link' => $this->dashboardLink,
        ];
    }
}
