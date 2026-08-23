<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['nullable', 'string', 'max:100'],
            'email' => ['nullable', 'email', 'max:191', 'required_without:phone', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:32', 'required_without:email', 'unique:users,phone'],
            'student_first_name' => ['required', 'string', 'max:100'],
            'student_last_name' => ['nullable', 'string', 'max:100'],
            'student_date_of_birth' => ['nullable', 'date', 'before:today'],

            'grade_level_id' => ['required', 'integer', 'exists:grade_levels,id'],
            'placement_result_token' => ['required', 'string'],
        ];
    }

    public function messages(): array
    {
        return [
            'email.required_without' => 'Veuillez fournir un e-mail ou un téléphone.',
            'phone.required_without' => 'Veuillez fournir un téléphone ou un e-mail.',
            'email.unique' => 'Cet e-mail est déjà utilisé.',
            'phone.unique' => 'Ce numéro de téléphone est déjà utilisé.',
            'grade_level_id.exists' => 'Le niveau scolaire est invalide.',
        ];
    }
}
