<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Older versions used "pending" for users, but UserStatus only accepts
        // "pending_activation". Normalize existing records before the enum cast reads them.
        DB::table('users')
            ->where('status', 'pending')
            ->update(['status' => 'pending_activation']);

        Schema::table('users', function (Blueprint $table): void {
            $table->string('status')->default('pending_activation')->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('status')->default('pending_activation')->change();
        });
    }
};
