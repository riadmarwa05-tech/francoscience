<?php

namespace App\Features\PlacementTest\Models;

use App\Enums\AssessmentType;
use App\Enums\AttemptStatus;
use App\Enums\ResultLevel;
use App\Models\AssessmentAttempt;
use App\Models\StudentProfile;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Proxy model for Placement Test Attempts.
 * No new table - uses existing `assessment_attempts` table.
 */
class PlacementAttempt extends AssessmentAttempt
{
    protected $table = 'assessment_attempts';

    protected $casts = [
        'result_level' => ResultLevel::class,
        'status' => AttemptStatus::class,
    ];

    protected static function booted(): void
    {
        static::addGlobalScope('placement', function (Builder $query) {
            $query->join('assessments', 'assessment_attempts.assessment_id', '=', 'assessments.id')
                ->where('assessments.assessment_type', AssessmentType::Placement->value);
        });
    }

    public function placementTest(): BelongsTo
    {
        return $this->belongsTo(PlacementTest::class, 'assessment_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(StudentProfile::class, 'student_profile_id');
    }

    public function answers(): HasMany
    {
        return $this->hasMany(PlacementAttemptAnswer::class, 'attempt_id');
    }
}
