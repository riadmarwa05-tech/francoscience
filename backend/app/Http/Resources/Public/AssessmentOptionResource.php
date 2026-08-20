<?php

namespace App\Http\Resources\Public;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AssessmentOptionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'option_text_fr' => $this->option_text_fr,
            'option_text_ar' => $this->option_text_ar,
            'display_order' => $this->display_order,
        ];
    }
}
