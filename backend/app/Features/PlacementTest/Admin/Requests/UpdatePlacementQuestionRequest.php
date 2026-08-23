<?php

namespace App\Features\PlacementTest\Admin\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePlacementQuestionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'question_type' => ['sometimes', 'string', 'in:single_choice,true_false'],
            'prompt_fr' => ['sometimes', 'string', 'max:2000'],
            'prompt_ar' => ['nullable', 'string', 'max:2000'],
            'points' => ['sometimes', 'integer', 'min:1', 'max:10'],
            'is_true' => ['required_if:question_type,true_false', 'boolean'],
            'options' => ['required_if:question_type,single_choice', 'array', 'min:2'],
            'options.*.option_text_fr' => ['required', 'string', 'max:500'],
            'options.*.option_text_ar' => ['nullable', 'string', 'max:500'],
            'options.*.is_correct' => ['required', 'boolean'],
        ];
    }

}
