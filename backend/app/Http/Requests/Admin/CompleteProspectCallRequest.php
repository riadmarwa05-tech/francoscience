<?php

namespace App\Http\Requests\Admin;

use App\Enums\ProspectCallOutcome;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CompleteProspectCallRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'direction' => ['sometimes', 'string', 'in:inbound,outbound'],
            'outcome' => ['required', Rule::enum(ProspectCallOutcome::class)],
            'notes' => ['nullable', 'string', 'max:2000'],
            'next_call_at' => [
                'nullable',
                'date',
                'after:now',
                'required_if:outcome,'.ProspectCallOutcome::CallbackRequested->value,
            ],
        ];
    }
}
