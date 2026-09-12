<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('prospect_calls', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('parent_profile_id')->constrained('parent_profiles')->cascadeOnDelete();
            $table->foreignId('admin_user_id')->constrained('users')->restrictOnDelete();
            $table->timestamp('started_at');
            $table->timestamp('ended_at')->nullable();
            $table->unsignedInteger('duration_seconds')->nullable();
            $table->string('outcome')->nullable();
            $table->text('notes')->nullable();
            $table->timestamp('next_call_at')->nullable();
            $table->timestamps();

            $table->index(['parent_profile_id', 'started_at']);
            $table->index(['next_call_at', 'outcome']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('prospect_calls');
    }
};
