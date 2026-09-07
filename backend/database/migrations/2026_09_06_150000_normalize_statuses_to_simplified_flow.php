<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Normalize users table: merge old statuses into 'pending'
        DB::table('users')
            ->whereIn('status', ['invited', 'pending_activation'])
            ->update(['status' => 'pending']);

        // 2. Normalize parent_profiles: merge old CRM statuses
        DB::table('parent_profiles')
            ->where('status', 'pending')
            ->update(['status' => 'pending_activation']);

        DB::table('parent_profiles')
            ->whereIn('status', ['contacted', 'no_answer'])
            ->update(['status' => 'pending_activation']);

        DB::table('parent_profiles')
            ->whereIn('status', ['pending_offer', 'pending_payment_verification'])
            ->update(['status' => 'invited']);
    }

    public function down(): void
    {
        // Non réversible de manière fiable
    }
};
