<?php

namespace App\Features\PlacementTest\Models;

use App\Models\AssessmentAttemptAnswer;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Proxy model for Placement Test Attempt Answers.
 * No new table - uses existing `assessment_attempt_answers` table.
 */
class PlacementAttemptAnswer extends AssessmentAttemptAnswer
{
    protected $table = 'assessment_attempt_answers';

    public function attempt(): BelongsTo
    {
        return $this->belongsTo(PlacementAttempt::class, 'attempt_id');
    }

    public function question(): BelongsTo
    {
        return $this->belongsTo(PlacementQuestion::class, 'question_id');
    }
}