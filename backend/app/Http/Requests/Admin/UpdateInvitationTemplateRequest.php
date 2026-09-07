<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateInvitationTemplateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => [
                'sometimes', 'string', 'max:100',
                Rule::unique('invitation_templates', 'name')->ignore($this->route('invitation_template')),
            ],
            'subject' => ['sometimes', 'string', 'max:191'],
            'body' => ['sometimes', 'string', 'max:5000'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.unique' => 'Un modèle avec ce nom existe déjà.',
        ];
    }
}
