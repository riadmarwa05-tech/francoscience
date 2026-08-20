<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StorePlanRequest extends FormRequest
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
            'code' => ['required', 'string', 'max:100', 'unique:subscription_plans,code'],
            'name_ar' => ['required', 'string', 'max:191'],
            'name_fr' => ['required', 'string', 'max:191'],
            'max_students' => ['required', 'integer', 'min:1'],
            'duration_days' => ['required', 'integer', 'min:1'],
            'price_amount' => ['required', 'numeric', 'min:0'],
            'currency_code' => ['nullable', 'string', 'max:3'],
        ];
    }
}
