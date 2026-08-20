<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('assessments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('program_id')->constrained('programs')->cascadeOnDelete();
            $table->foreignId('lesson_id')->nullable()->constrained('lessons')->cascadeOnDelete();
            $table->foreignId('grade_level_id')->nullable()->constrained('grade_levels')->nullOnDelete();
            $table->foreignId('subject_id')->nullable()->constrained('subjects')->nullOnDelete();
            $table->enum('assessment_type', ['placement', 'lesson_quiz', 'final']);
            $table->string('title_ar', 191);
            $table->string('title_fr', 191);
            $table->boolean('is_published')->default(false);
            $table->decimal('pass_score_percent', 5, 2)->nullable();
            $table->timestamps();

            $table->index(['program_id', 'assessment_type', 'is_published']);
            $table->index(['grade_level_id', 'subject_id']);
        });

        Schema::create('assessment_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assessment_id')->constrained('assessments')->cascadeOnDelete();
            $table->enum('question_type', ['single_choice', 'true_false', 'multiple_choice', 'matching', 'sentence_completion', 'translation', 'comprehension']);
            $table->text('prompt_fr');
            $table->text('prompt_ar')->nullable();
            $table->text('explanation_ar')->nullable();
            $table->text('explanation_fr')->nullable();
            $table->decimal('points', 8, 2)->default(1.00);
            $table->unsignedSmallInteger('display_order');
            $table->timestamps();

            $table->unique(['assessment_id', 'display_order']);
        });

        Schema::create('assessment_options', function (Blueprint $table) {
            $table->id();
            $table->foreignId('question_id')->constrained('assessment_questions')->cascadeOnDelete();
            $table->text('option_text_fr');
            $table->text('option_text_ar')->nullable();
            $table->boolean('is_correct')->default(false);
            $table->unsignedSmallInteger('display_order');
            $table->timestamps();

            $table->unique(['question_id', 'display_order']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('assessment_options');
        Schema::dropIfExists('assessment_questions');
        Schema::dropIfExists('assessments');
    }
};
