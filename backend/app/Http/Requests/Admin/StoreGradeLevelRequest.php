<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreGradeLevelRequest extends FormRequest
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
            'code' => ['required', 'string', 'max:50', 'unique:grade_levels,code'],
            'name_ar' => ['required', 'string', 'max:150'],
            'name_fr' => ['required', 'string', 'max:150'],
            'sort_order' => ['required', 'integer'],
        ];
    }
}
