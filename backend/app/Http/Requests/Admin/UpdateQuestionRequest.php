<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateQuestionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Same rules as creation, except every field is optional on update.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'question_type' => ['sometimes', Rule::in(['single_choice', 'true_false'])],
            'prompt_fr' => ['sometimes', 'string'],
            'prompt_ar' => ['nullable', 'string'],
            'points' => ['nullable', 'numeric', 'min:0'],
            'is_true' => ['required_if:question_type,true_false', 'boolean'],
            'options' => ['required_if:question_type,single_choice', 'array', 'min:2'],
            'options.*.option_text_fr' => ['required', 'string'],
            'options.*.option_text_ar' => ['nullable', 'string'],
            'options.*.is_correct' => ['required', 'boolean'],
        ];
    }
}
