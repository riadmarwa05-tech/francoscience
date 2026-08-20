<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreLearningItemRequest extends FormRequest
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
            'item_type' => ['required', Rule::in(['word', 'sentence'])],
            'french_text' => ['required', 'string'],
            'arabic_translation' => ['required', 'string'],
            'arabic_explanation' => ['nullable', 'string'],
            'example_sentence_fr' => ['nullable', 'string'],
            'example_sentence_ar' => ['nullable', 'string'],
            'exercise_context_fr' => ['nullable', 'string'],
            'exercise_context_ar' => ['nullable', 'string'],
            'audio_asset_id' => ['nullable', 'integer', 'exists:audio_assets,id'],
            'display_order' => ['nullable', 'integer', 'min:1'],
        ];
    }
}
