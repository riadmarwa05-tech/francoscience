<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('grade_levels', function (Blueprint $table) {
            $table->id();
            $table->string('code', 50)->unique();
            $table->string('name_ar', 150);
            $table->string('name_fr', 150);
            $table->unsignedSmallInteger('sort_order')->unique();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('subjects', function (Blueprint $table) {
            $table->id();
            $table->string('code', 50)->unique();
            $table->string('name_ar', 150);
            $table->string('name_fr', 150);
            $table->unsignedSmallInteger('sort_order')->unique();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('programs', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->foreignId('grade_level_id')->constrained('grade_levels')->cascadeOnDelete();
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->string('code', 100)->unique();
            $table->string('name_ar', 191);
            $table->string('name_fr', 191);
            $table->text('description_ar')->nullable();
            $table->text('description_fr')->nullable();
            $table->unsignedSmallInteger('duration_weeks');
            $table->enum('status', ['draft', 'published', 'archived'])->default('draft');
            $table->timestamp('published_at')->nullable();
            $table->foreignId('created_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['grade_level_id', 'subject_id', 'status']);
        });

        Schema::create('program_weeks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('program_id')->constrained('programs')->cascadeOnDelete();
            $table->unsignedSmallInteger('week_number');
            $table->string('title_ar', 191);
            $table->string('title_fr', 191);
            $table->text('learning_objectives_ar')->nullable();
            $table->text('learning_objectives_fr')->nullable();
            $table->enum('status', ['draft', 'published', 'archived'])->default('draft');
            $table->timestamps();

            $table->unique(['program_id', 'week_number']);
        });

        Schema::create('lessons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('program_week_id')->constrained('program_weeks')->cascadeOnDelete();
            $table->unsignedSmallInteger('lesson_number');
            $table->string('title_ar', 191);
            $table->string('title_fr', 191);
            $table->unsignedSmallInteger('estimated_minutes')->nullable();
            $table->enum('status', ['draft', 'published', 'archived'])->default('draft');
            $table->timestamps();

            $table->unique(['program_week_id', 'lesson_number']);
        });

        Schema::create('audio_assets', function (Blueprint $table) {
            $table->id();
            $table->string('storage_disk', 50);
            $table->string('storage_path', 500)->unique();
            $table->string('mime_type', 100);
            $table->unsignedInteger('duration_ms')->nullable();
            $table->unsignedBigInteger('file_size_bytes')->nullable();
            $table->char('checksum_sha256', 64)->nullable();
            $table->enum('status', ['draft', 'active', 'archived'])->default('draft')->index();
            $table->foreignId('created_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('learning_items', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->enum('item_type', ['word', 'sentence']);
            $table->text('french_text');
            $table->text('arabic_translation');
            $table->text('arabic_explanation')->nullable();
            $table->text('example_sentence_fr')->nullable();
            $table->text('example_sentence_ar')->nullable();
            $table->text('exercise_context_fr')->nullable();
            $table->text('exercise_context_ar')->nullable();
            $table->foreignId('audio_asset_id')->nullable()->constrained('audio_assets')->nullOnDelete();
            $table->enum('status', ['draft', 'published', 'archived'])->default('draft');
            $table->foreignId('created_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['item_type', 'status']);
        });

        Schema::create('lesson_learning_items', function (Blueprint $table) {
            $table->foreignId('lesson_id')->constrained('lessons')->cascadeOnDelete();
            $table->foreignId('learning_item_id')->constrained('learning_items')->cascadeOnDelete();
            $table->unsignedSmallInteger('display_order');
            $table->boolean('is_required')->default(true);
            $table->timestamp('created_at')->useCurrent();

            $table->primary(['lesson_id', 'learning_item_id']);
            $table->unique(['lesson_id', 'display_order']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('lesson_learning_items');
        Schema::dropIfExists('learning_items');
        Schema::dropIfExists('audio_assets');
        Schema::dropIfExists('lessons');
        Schema::dropIfExists('program_weeks');
        Schema::dropIfExists('programs');
        Schema::dropIfExists('subjects');
        Schema::dropIfExists('grade_levels');
    }
};
