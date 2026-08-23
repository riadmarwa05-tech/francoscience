<?php

namespace App\Features\PlacementTest\Admin\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StorePlacementQuestionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'question_type' => ['required', 'string', 'in:single_choice,true_false'],
            'prompt_fr' => ['required', 'string', 'max:2000'],
            'prompt_ar' => ['nullable', 'string', 'max:2000'],
            'points' => ['sometimes', 'integer', 'min:1', 'max:10'],
            'is_true' => ['required_if:question_type,true_false', 'boolean'],
            'options' => ['required_if:question_type,single_choice', 'array', 'min:2'],
            'options.*.option_text_fr' => ['required', 'string', 'max:500'],
            'options.*.option_text_ar' => ['nullable', 'string', 'max:500'],
            'options.*.is_correct' => ['required', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'question_type.required' => 'Le type de question est requis.',
            'prompt_fr.required' => 'L\'intitulé en français est requis.',
            'options.required_if' => 'Les options sont requises pour les QCM.',
            'options.min' => 'Un QCM doit avoir au moins 2 options.',
            'options.*.is_correct.required' => 'Indiquez la bonne réponse pour chaque option.',
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($this->input('question_type') !== 'single_choice') {
                return;
            }

            $hasCorrectAnswer = collect($this->input('options', []))
                ->contains(fn (array $option): bool => (bool) ($option['is_correct'] ?? false));

            if (! $hasCorrectAnswer) {
                $validator->errors()->add('options', 'Un QCM doit contenir au moins une bonne réponse.');
            }
        }];
    }

}
