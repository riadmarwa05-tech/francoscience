<?php

use App\Enums\ParentProfileStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('parent_profiles')
            ->where('status', 'pending')
            ->update(['status' => ParentProfileStatus::PendingActivation->value]);

        Schema::table('parent_profiles', function (Blueprint $table): void {
            $table->string('status')->default(ParentProfileStatus::PendingActivation->value)->change();
        });
    }

    public function down(): void
    {
        Schema::table('parent_profiles', function (Blueprint $table): void {
            $table->string('status')->default('pending')->change();
        });
    }
};
