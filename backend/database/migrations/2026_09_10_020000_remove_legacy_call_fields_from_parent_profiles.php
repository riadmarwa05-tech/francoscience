<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('parent_profiles', function (Blueprint $table): void {
            $table->dropColumn(['called_at', 'call_notes', 'call_duration_minutes']);
        });
    }

    public function down(): void
    {
        Schema::table('parent_profiles', function (Blueprint $table): void {
            $table->timestamp('called_at')->nullable();
            $table->text('call_notes')->nullable();
            $table->unsignedSmallInteger('call_duration_minutes')->nullable();
        });
    }
};
