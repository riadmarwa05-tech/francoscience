<?php

namespace App\Http\Requests\Parent;

use Illuminate\Foundation\Http\FormRequest;

class ChooseOfferRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'offer_id' => ['required', 'integer', 'exists:subscription_plans,id'],
            'payment_proof' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'], // 5MB max
        ];
    }

    public function messages(): array
    {
        return [
            'offer_id.required' => 'Veuillez choisir une offre.',
            'offer_id.exists' => 'L\'offre sélectionnée n\'existe pas.',
            'payment_proof.required' => 'Le justificatif de paiement est requis.',
            'payment_proof.mimes' => 'Le justificatif doit être une image (JPG, PNG) ou un PDF.',
            'payment_proof.max' => 'Le fichier ne doit pas dépasser 5 Mo.',
        ];
    }
}
