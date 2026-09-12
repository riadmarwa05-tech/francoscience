<?php

namespace App\Features\PlacementTest\Admin\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdatePlacementTestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title_fr' => ['sometimes', 'string', 'max:191'],
            'title_ar' => ['sometimes', 'nullable', 'string', 'max:191'],
            'is_published' => ['sometimes', 'boolean'],
            'questions_per_attempt' => ['sometimes', 'nullable', 'integer', 'min:1', 'max:50'],
        ];
    }
}
