<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('student_program_enrollments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_profile_id')->constrained('student_profiles')->cascadeOnDelete();
            $table->foreignId('program_id')->constrained('programs')->cascadeOnDelete();
            $table->unsignedBigInteger('subscription_id')->nullable(); // Foreign key added later to avoid circular dependency
            $table->enum('status', ['pending', 'active', 'completed', 'paused', 'expired', 'cancelled'])->default('pending');
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamp('last_activity_at')->nullable();
            $table->timestamps();

            $table->index(['student_profile_id', 'status']);
            $table->index(['program_id', 'status']);
        });

        Schema::create('assessment_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assessment_id')->constrained('assessments')->cascadeOnDelete();
            $table->foreignId('student_profile_id')->constrained('student_profiles')->cascadeOnDelete();
            $table->foreignId('enrollment_id')->nullable()->constrained('student_program_enrollments')->nullOnDelete();
            $table->enum('status', ['in_progress', 'submitted', 'graded', 'abandoned'])->default('in_progress');
            $table->timestamp('started_at')->useCurrent();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('graded_at')->nullable();
            $table->decimal('score_points', 10, 2)->nullable();
            $table->decimal('max_points', 10, 2)->nullable();
            $table->decimal('score_percent', 5, 2)->nullable();
            $table->enum('result_level', ['level_1', 'level_2', 'level_3'])->nullable();
            $table->timestamps();

            $table->index(['student_profile_id', 'assessment_id', 'status'], 'idx_student_assess_status');
        });

        Schema::create('assessment_attempt_answers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('attempt_id')->constrained('assessment_attempts')->cascadeOnDelete();
            $table->foreignId('question_id')->constrained('assessment_questions')->cascadeOnDelete();
            $table->foreignId('selected_option_id')->nullable()->constrained('assessment_options')->nullOnDelete();
            $table->text('answer_text')->nullable();
            $table->boolean('is_correct')->nullable();
            $table->decimal('points_awarded', 8, 2)->nullable();
            $table->timestamp('answered_at')->nullable();
            $table->timestamps();

            $table->unique(['attempt_id', 'question_id']);
        });

        Schema::create('student_lesson_progress', function (Blueprint $table) {
            $table->id();
            $table->foreignId('enrollment_id')->constrained('student_program_enrollments')->cascadeOnDelete();
            $table->foreignId('lesson_id')->constrained('lessons')->cascadeOnDelete();
            $table->enum('status', ['not_started', 'in_progress', 'completed'])->default('not_started');
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->unsignedSmallInteger('last_position')->nullable();
            $table->timestamps();

            $table->unique(['enrollment_id', 'lesson_id']);
            $table->index(['enrollment_id', 'status']);
        });

        Schema::create('student_learning_item_progress', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_profile_id')->constrained('student_profiles')->cascadeOnDelete();
            $table->foreignId('learning_item_id')->constrained('learning_items')->cascadeOnDelete();
            $table->unsignedInteger('times_viewed')->default(0);
            $table->unsignedInteger('times_audio_played')->default(0);
            $table->unsignedInteger('correct_attempts')->default(0);
            $table->unsignedInteger('incorrect_attempts')->default(0);
            $table->enum('mastery_status', ['new', 'learning', 'mastered', 'needs_review'])->default('new');
            $table->timestamp('last_interacted_at')->nullable();
            $table->timestamps();

            $table->unique(['student_profile_id', 'learning_item_id'], 'uq_student_learning_item');
            $table->index(['student_profile_id', 'mastery_status'], 'idx_student_mastery_status');
        });
    }

    public function down()
    {
        Schema::dropIfExists('student_learning_item_progress');
        Schema::dropIfExists('student_lesson_progress');
        Schema::dropIfExists('assessment_attempt_answers');
        Schema::dropIfExists('assessment_attempts');
        Schema::dropIfExists('student_program_enrollments');
    }
};
