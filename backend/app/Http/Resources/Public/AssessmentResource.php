<?php

namespace App\Http\Resources\Public;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Public-facing assessment. Deliberately excludes correct answers
 * so visitors cannot retrieve the placement test answer key.
 */
class AssessmentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title_fr' => $this->title_fr,
            'title_ar' => $this->title_ar,
            'assessment_type' => $this->assessment_type,
            'questions' => AssessmentQuestionResource::collection($this->whenLoaded('questions')),
        ];
    }
}
