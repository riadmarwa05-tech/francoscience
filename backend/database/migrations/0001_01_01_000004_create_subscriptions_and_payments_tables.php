<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('subscription_plans', function (Blueprint $table) {
            $table->id();
            $table->string('code', 100)->unique();
            $table->string('name_ar', 191);
            $table->string('name_fr', 191);
            $table->unsignedSmallInteger('max_students')->default(1);
            $table->unsignedSmallInteger('duration_days');
            $table->decimal('price_amount', 12, 2);
            $table->char('currency_code', 3)->default('MAD');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('subscriptions', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->foreignId('parent_profile_id')->constrained('parent_profiles')->cascadeOnDelete();
            $table->foreignId('subscription_plan_id')->constrained('subscription_plans')->cascadeOnDelete();
            $table->enum('status', ['pending', 'under_review', 'active', 'suspended', 'expired', 'rejected', 'cancelled'])->default('pending');
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->timestamp('activated_at')->nullable();
            $table->foreignId('activated_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('rejection_reason', 1000)->nullable();
            $table->timestamps();

            $table->index(['parent_profile_id', 'status']);
            $table->index(['status', 'ends_at']);
        });

        Schema::table('student_program_enrollments', function (Blueprint $table) {
            $table->foreign('subscription_id')->references('id')->on('subscriptions')->nullOnDelete();
        });

        Schema::create('subscription_students', function (Blueprint $table) {
            $table->foreignId('subscription_id')->constrained('subscriptions')->cascadeOnDelete();
            $table->foreignId('student_profile_id')->constrained('student_profiles')->cascadeOnDelete();
            $table->timestamp('created_at')->useCurrent();

            $table->primary(['subscription_id', 'student_profile_id']);
        });

        Schema::create('payment_proofs', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->foreignId('subscription_id')->constrained('subscriptions')->cascadeOnDelete();
            $table->foreignId('submitted_by_user_id')->constrained('users')->cascadeOnDelete();
            $table->string('payment_method', 100)->nullable();
            $table->decimal('claimed_amount', 12, 2)->nullable();
            $table->char('currency_code', 3)->default('MAD');
            $table->string('payment_reference', 191)->nullable();
            $table->string('storage_disk', 50);
            $table->string('storage_path', 500)->unique();
            $table->string('mime_type', 100);
            $table->enum('status', ['submitted', 'under_review', 'approved', 'rejected'])->default('submitted');
            $table->foreignId('reviewed_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('review_notes', 2000)->nullable();
            $table->timestamp('submitted_at')->useCurrent();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->index(['subscription_id', 'status']);
            $table->index(['status', 'submitted_at']);
        });

        Schema::create('subscription_status_history', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subscription_id')->constrained('subscriptions')->cascadeOnDelete();
            $table->enum('previous_status', ['pending', 'under_review', 'active', 'suspended', 'expired', 'rejected', 'cancelled'])->nullable();
            $table->enum('new_status', ['pending', 'under_review', 'active', 'suspended', 'expired', 'rejected', 'cancelled']);
            $table->foreignId('changed_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('reason', 1000)->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['subscription_id', 'created_at']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('subscription_status_history');
        Schema::dropIfExists('payment_proofs');
        Schema::dropIfExists('subscription_students');
        Schema::table('student_program_enrollments', function (Blueprint $table) {
            $table->dropForeign(['subscription_id']);
        });
        Schema::dropIfExists('subscriptions');
        Schema::dropIfExists('subscription_plans');
    }
};
