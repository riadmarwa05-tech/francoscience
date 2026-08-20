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
            'password' => ['required', 'string', 'min:8', 'confirmed'],

            'student_first_name' => ['required', 'string', 'max:100'],
            'student_last_name' => ['nullable', 'string', 'max:100'],
            'student_date_of_birth' => ['nullable', 'date', 'before:today'],

            'grade_level_id' => ['required', 'integer', 'exists:grade_levels,id'],
            'results' => ['required', 'array', 'min:1'],
            'results.*.assessment_id' => ['required', 'integer', 'exists:assessments,id'],
            'results.*.answers' => ['required', 'array'],
            'results.*.answers.*' => ['integer'],
            'results.*.question_ids' => ['sometimes', 'array'],
            'results.*.question_ids.*' => ['integer', 'distinct'],
        ];
    }

    public function messages(): array
    {
        return [
            'email.required_without' => 'Veuillez fournir un e-mail ou un téléphone.',
            'phone.required_without' => 'Veuillez fournir un téléphone ou un e-mail.',
            'email.unique' => 'Cet e-mail est déjà utilisé.',
            'phone.unique' => 'Ce numéro de téléphone est déjà utilisé.',
            'password.min' => 'Le mot de passe doit contenir au moins 8 caractères.',
            'password.confirmed' => 'La confirmation du mot de passe ne correspond pas.',
            'grade_level_id.exists' => 'Le niveau scolaire est invalide.',
        ];
    }
}
