<?php

namespace App\Features\PlacementTest\Public\Requests;

use Illuminate\Foundation\Http\FormRequest;

class EvaluatePlacementTestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'results' => 'required|array|min:1',
            'results.*.assessment_id' => 'required|integer|exists:assessments,id',
            'results.*.answers' => 'required|array',
            'results.*.answers.*' => 'integer',
            'results.*.question_ids' => 'sometimes|array',
            'results.*.question_ids.*' => 'integer|distinct',
        ];
    }

    public function messages(): array
    {
        return [
            'results.required' => 'Les résultats sont requis.',
            'results.*.assessment_id.exists' => 'Un des tests soumis n\'existe pas.',
            'results.*.answers.required' => 'Les réponses sont requises pour chaque test.',
        ];
    }
}