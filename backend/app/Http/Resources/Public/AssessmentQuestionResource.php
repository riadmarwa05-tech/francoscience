<?php

namespace App\Http\Resources\Public;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AssessmentQuestionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'question_type' => $this->question_type,
            'prompt_fr' => $this->prompt_fr,
            'prompt_ar' => $this->prompt_ar,
            'points' => (float) $this->points,
            'display_order' => $this->display_order,
            'options' => AssessmentOptionResource::collection($this->whenLoaded('options')),
        ];
    }
}
