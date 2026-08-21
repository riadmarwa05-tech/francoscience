<?php

namespace App\Features\PlacementTest\Models;

use App\Enums\AssessmentType;
use App\Models\Assessment;
use App\Models\GradeLevel;
use App\Models\Subject;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Proxy model for Placement Tests (Assessment with type = placement).
 * No new table - uses existing `assessments` table with assessment_type = placement.
 */
class PlacementTest extends Assessment
{
    protected $table = 'assessments';

    protected static function booted(): void
    {
        static::addGlobalScope('placement', function ($query) {
            $query->where('assessment_type', AssessmentType::Placement->value);
        });
    }

    public function questions(): HasMany
    {
        return $this->hasMany(PlacementQuestion::class, 'assessment_id')->orderBy('display_order');
    }

    public function gradeLevel(): BelongsTo
    {
        return $this->belongsTo(GradeLevel::class);
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    public function attempts(): HasMany
    {
        return $this->hasMany(PlacementAttempt::class, 'assessment_id');
    }
}