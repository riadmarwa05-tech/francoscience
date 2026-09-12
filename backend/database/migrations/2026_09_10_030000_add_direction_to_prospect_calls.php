<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('prospect_calls', function (Blueprint $table): void {
            $table->string('direction')->default('outbound')->after('admin_user_id');
        });
    }

    public function down(): void
    {
        Schema::table('prospect_calls', function (Blueprint $table): void {
            $table->dropColumn('direction');
        });
    }
};
