<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('parent_profiles')
            ->whereIn('status', ['pending', 'pending_activation', 'contacted', 'no_answer'])
            ->update(['status' => 'to_contact']);
    }

    public function down(): void
    {
        DB::table('parent_profiles')
            ->where('status', 'to_contact')
            ->update(['status' => 'pending_activation']);
    }
};
