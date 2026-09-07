<?php

require __DIR__ . '/vendor/autoload.php';

$app = require __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

echo "=== CONFIG RESEND ===\n";
echo "Mailer: " . config('mail.default') . "\n";
echo "From: " . config('mail.from.address') . "\n";
echo "Resend key: " . (config('services.resend.key') ? 'SET (' . substr(config('services.resend.key'), 0, 10) . '...)' : 'NOT SET') . "\n\n";

echo "=== ENVOI TEST ===\n";
try {
    Illuminate\Support\Facades\Mail::raw('Ceci est un test depuis FrancoScience.', function($message) {
        $message->to('test@resend.dev')->subject('Test FrancoScience Resend');
    });
    echo "SUCCES: Email envoyé!\n";
} catch (Throwable $e) {
    echo "ERREUR: " . $e->getMessage() . "\n";
    echo "Class: " . get_class($e) . "\n";
}
