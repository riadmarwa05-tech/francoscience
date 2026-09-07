<?php

require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

echo "ParentProfiles: " . App\Models\ParentProfile::count() . "\n";
echo "Users: " . App\Models\User::count() . "\n";
echo "AccountInvitations: " . App\Models\AccountInvitation::count() . "\n";

// Test the ProspectController query directly
$query = App\Models\ParentProfile::query()
    ->with([
        'user',
        'students.attempts.assessment.subject',
        'subscriptions.plan',
        'accountInvitations' => fn ($q) => $q->latest(),
    ])
    ->orderBy('created_at', 'desc');

try {
    $prospects = $query->paginate(20);
    echo "Prospects paginated OK: " . $prospects->total() . " total\n";
    foreach ($prospects->items() as $p) {
        echo "  - ID={$p->id} user={$p->user?->first_name} status={$p->status?->value}\n";
    }
} catch (Throwable $e) {
    echo "ERREUR QUERY: " . $e->getMessage() . "\n";
    echo "File: " . $e->getFile() . ":" . $e->getLine() . "\n";
}
