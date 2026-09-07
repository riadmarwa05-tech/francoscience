<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('account_invitations', function (Blueprint $table) {
            $table->string('subject')->nullable()->after('destination');
            $table->text('body')->nullable()->after('subject');
            $table->string('template_name')->nullable()->after('body');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('account_invitations', function (Blueprint $table) {
            $table->dropColumn(['subject', 'body', 'template_name']);
        });
    }
};
