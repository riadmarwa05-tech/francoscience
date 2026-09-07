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
            'email' => ['required_without:phone', 'nullable', 'email', 'max:191'],
            'phone' => ['required_without:email', 'nullable', 'string', 'max:32'],
            'role' => ['required', Rule::in(['parent', 'student'])],
            'first_name' => ['required', 'string', 'max:100'],
            'delivery_channel' => ['sometimes', Rule::in(['email', 'sms', 'whatsapp'])],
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
            'email.required_without' => 'L\'e-mail ou le téléphone est requis.',
            'phone.required_without' => 'L\'e-mail ou le téléphone est requis.',
            'template_id.exists' => 'Le modèle d\'invitation sélectionné n\'existe pas.',
        ];
    }
}
