<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInvitationRequest extends FormRequest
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
            'email' => ['required', 'email', 'max:191'],
            'phone' => ['nullable', 'string', 'max:32'],
            'role' => ['required', Rule::in(['parent'])],
            'first_name' => ['required', 'string', 'max:100'],
            'delivery_channel' => ['sometimes', Rule::in(['email'])],
            'template_id' => ['sometimes', 'nullable', 'integer', 'exists:invitation_templates,id'],
            'custom_subject' => ['sometimes', 'nullable', 'string', 'max:191'],
            'custom_body' => ['sometimes', 'nullable', 'string', 'max:5000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'email.required' => 'L\'e-mail est requis pour envoyer une invitation.',
            'template_id.exists' => 'Le modèle d\'invitation sélectionné n\'existe pas.',
        ];
    }
}
