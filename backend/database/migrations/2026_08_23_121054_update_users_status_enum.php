<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // The status column already exists as string with enum cast
        // No schema change needed - just the enum class was updated
        // If you need to change default for new users:
        Schema::table('users', function (Blueprint $table) {
            $table->string('status')->default('pending')->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('status')->default('pending_activation')->change();
        });
    }
};
