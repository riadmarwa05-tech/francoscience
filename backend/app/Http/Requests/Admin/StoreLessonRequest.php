<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreLessonRequest extends FormRequest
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
            'lesson_number' => ['required', 'integer', 'min:1'],
            'title_ar' => ['required', 'string', 'max:191'],
            'title_fr' => ['required', 'string', 'max:191'],
            'estimated_minutes' => ['nullable', 'integer', 'min:1'],
        ];
    }
}
