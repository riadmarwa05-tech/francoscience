<?php

namespace App\Features\PlacementTest\Models;

use App\Models\AssessmentQuestion;
use App\Models\AssessmentOption;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Proxy model for Placement Test Questions.
 * No new table - uses existing `assessment_questions` table.
 */
class PlacementQuestion extends AssessmentQuestion
{
    protected $table = 'assessment_questions';

    public function options(): HasMany
    {
        return $this->hasMany(PlacementOption::class, 'question_id')->orderBy('display_order');
    }

    public function placementTest(): BelongsTo
    {
        return $this->belongsTo(PlacementTest::class, 'assessment_id');
    }
}