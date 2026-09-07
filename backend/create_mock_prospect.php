<?php

require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$user = App\Models\User::create([
    'first_name' => 'Jean', 
    'last_name' => 'Dupont', 
    'email' => 'jean.dupont@test.com', 
    'status' => 'pending', 
    'password' => bcrypt('password')
]); 

$parent = App\Models\ParentProfile::create([
    'user_id' => $user->id, 
    'preferred_contact_channel' => 'email', 
    'status' => 'pending_activation'
]); 

$student = App\Models\StudentProfile::create([
    'parent_profile_id' => $parent->id, 
    'first_name' => 'Léo', 
    'last_name' => 'Dupont',
    'status' => 'active'
]);

echo "Mock prospect created!\n";
