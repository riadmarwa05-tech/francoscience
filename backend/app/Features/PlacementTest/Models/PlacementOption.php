<?php

namespace App\Features\PlacementTest\Models;

use App\Models\AssessmentOption;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Proxy model for Placement Test Options.
 * No new table - uses existing `assessment_options` table.
 */
class PlacementOption extends AssessmentOption
{
    protected $table = 'assessment_options';

    public function question(): BelongsTo
    {
        return $this->belongsTo(PlacementQuestion::class, 'question_id');
    }
}