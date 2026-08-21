<?php

namespace App\Features\PlacementTest\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PlacementTestResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'grade_level_id' => $this->grade_level_id,
            'subject_id' => $this->subject_id,
            'title_fr' => $this->title_fr,
            'title_ar' => $this->title_ar,
            'is_published' => $this->is_published,
            'grade_level' => $this->whenLoaded('gradeLevel'),
            'subject' => $this->whenLoaded('subject'),
            'questions_count' => $this->whenCounted('questions'),
        ];
    }
}