<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
$p = App\Models\ParentProfile::find(2);
if ($p) {
    echo "Email: " . $p->user->email . "\n";
} else {
    echo "Parent not found\n";
}
