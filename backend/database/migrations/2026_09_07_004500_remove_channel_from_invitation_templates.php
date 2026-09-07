<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('invitation_templates', function (Blueprint $table) {
            $table->dropColumn(['channel', 'is_default']);
        });
    }

    public function down(): void
    {
        Schema::table('invitation_templates', function (Blueprint $table) {
            $table->enum('channel', ['email', 'sms', 'whatsapp'])->default('email');
            $table->boolean('is_default')->default(false);
        });
    }
};
