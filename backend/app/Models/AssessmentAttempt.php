<?php

namespace App\Models;

use App\Enums\AttemptStatus;
use App\Enums\ResultLevel;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AssessmentAttempt extends Model
{
    protected $fillable = [
        'assessment_id',
        'student_profile_id',
        'enrollment_id',
        'status',
        'started_at',
        'submitted_at',
        'graded_at',
        'score_points',
        'max_points',
        'score_percent',
        'result_level',
    ];

    protected $casts = [
        'started_at' => 'datetime',
        'submitted_at' => 'datetime',
        'graded_at' => 'datetime',
        'score_points' => 'float',
        'max_points' => 'float',
        'score_percent' => 'float',
        'status' => AttemptStatus::class,
        'result_level' => ResultLevel::class,
    ];

    public function assessment(): BelongsTo
    {
        return $this->belongsTo(Assessment::class);
    }

    public function studentProfile(): BelongsTo
    {
        return $this->belongsTo(StudentProfile::class);
    }

    public function enrollment(): BelongsTo
    {
        return $this->belongsTo(StudentProgramEnrollment::class, 'enrollment_id');
    }

    public function answers(): HasMany
    {
        return $this->hasMany(AssessmentAttemptAnswer::class, 'attempt_id');
    }
}
