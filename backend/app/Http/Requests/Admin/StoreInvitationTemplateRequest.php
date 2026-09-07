<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInvitationTemplateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100', 'unique:invitation_templates,name'],
            'subject' => ['required', 'string', 'max:191'],
            'body' => ['required', 'string', 'max:5000'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.unique' => 'Un modèle avec ce nom existe déjà.',
            'name.required' => 'Le nom du modèle est requis.',
            'subject.required' => 'L\'objet est requis.',
            'body.required' => 'Le contenu est requis.',
        ];
    }
}
