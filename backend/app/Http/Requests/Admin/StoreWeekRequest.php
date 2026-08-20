<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreWeekRequest extends FormRequest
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
            'week_number' => ['required', 'integer', 'min:1'],
            'title_ar' => ['required', 'string', 'max:191'],
            'title_fr' => ['required', 'string', 'max:191'],
            'learning_objectives_fr' => ['nullable', 'string'],
            'learning_objectives_ar' => ['nullable', 'string'],
        ];
    }
}
