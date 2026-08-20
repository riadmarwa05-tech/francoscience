<?php

namespace App\Http\Requests\Visitor;

use Illuminate\Foundation\Http\FormRequest;

class EvaluateAssessmentRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'answers' => ['required', 'array'],
            'answers.*' => ['integer'],
            'question_ids' => ['sometimes', 'array'],
            'question_ids.*' => ['integer', 'distinct'],
        ];
    }
}
