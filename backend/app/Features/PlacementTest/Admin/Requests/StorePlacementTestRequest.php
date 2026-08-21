<?php

namespace App\Features\PlacementTest\Admin\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePlacementTestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'grade_level_id' => ['required', 'integer', Rule::exists('grade_levels', 'id')],
            'subject_id' => ['required', 'integer', Rule::exists('subjects', 'id')],
            'is_published' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'grade_level_id.required' => 'Le niveau scolaire est requis.',
            'subject_id.required' => 'La matière est requise.',
            'grade_level_id.exists' => 'Le niveau scolaire sélectionné n\'existe pas.',
            'subject_id.exists' => 'La matière sélectionnée n\'existe pas.',
        ];
    }
}