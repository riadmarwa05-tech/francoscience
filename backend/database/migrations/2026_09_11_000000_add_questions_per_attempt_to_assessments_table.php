<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('assessments', function (Blueprint $table) {
            $table->unsignedSmallInteger('questions_per_attempt')
                ->nullable()
                ->after('pass_score_percent')
                ->comment('Nombre de questions tirées aléatoirement pour une tentative (null = défaut 10)');
        });
    }

    public function down(): void
    {
        Schema::table('assessments', function (Blueprint $table) {
            $table->dropColumn('questions_per_attempt');
        });
    }
};
