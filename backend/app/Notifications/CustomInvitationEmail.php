<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class CustomInvitationEmail extends Notification
{

    public function __construct(
        public string $customSubject,
        public string $customBody,
        public string $activationLink,
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $mail = (new MailMessage)
            ->subject($this->customSubject)
            ->greeting('Bonjour '.($notifiable->first_name ?? 'Parent').',');

        // Split the body into lines for proper formatting
        $lines = array_filter(explode("\n", $this->customBody), fn ($line) => trim($line) !== '');
        foreach ($lines as $line) {
            $mail->line(trim($line));
        }

        $mail->action('Activer mon compte', $this->activationLink)
            ->salutation('L\'équipe FrancoScience');

        return $mail;
    }

    public function toArray(object $notifiable): array
    {
        return [
            'subject' => $this->customSubject,
            'activation_link' => $this->activationLink,
        ];
    }
}
