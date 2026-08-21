<?php

namespace App\Features\PlacementTest\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PlacementResultResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'assessment_id' => $this['assessment_id'],
            'subject' => $this['subject'],
            'score_points' => $this['score_points'],
            'max_points' => $this['max_points'],
            'score_percent' => $this['score_percent'],
            'result_level' => $this['result_level'],
        ];
    }
}