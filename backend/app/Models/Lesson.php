<?php

namespace App\Models;

use App\Enums\AssessmentType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Lesson extends Model
{
    protected $fillable = [
        'program_week_id', 'lesson_number', 'title_ar', 'title_fr',
        'estimated_minutes', 'status',
    ];

    public function week(): BelongsTo
    {
        return $this->belongsTo(ProgramWeek::class, 'program_week_id');
    }

    public function learningItems(): BelongsToMany
    {
        return $this->belongsToMany(LearningItem::class, 'lesson_learning_items')
            ->withPivot(['display_order', 'is_required'])
            ->orderByPivot('display_order');
    }

    /**
     * Quizzes of the lesson are stored as assessments of type lesson_quiz.
     */
    public function assessments(): HasMany
    {
        return $this->hasMany(Assessment::class, 'lesson_id')
            ->where('assessment_type', AssessmentType::LessonQuiz->value)
            ->orderBy('id');
    }
}
