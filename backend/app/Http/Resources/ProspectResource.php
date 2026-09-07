<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProspectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $userStatus = $this->user?->status?->value;
        $profileStatus = $this->status?->value;
        $subscription = $this->whenLoaded('subscriptions', fn () => $this->subscriptions->first());
        $invitation = $this->whenLoaded('accountInvitations', fn () => $this->accountInvitations->first());

        // Statut global dérivé pour l'affichage admin
        $globalStatus = $this->computeGlobalStatus($profileStatus, $subscription, $invitation);

        // Premier élève (le principal)
        $student = $this->students->first();

        return [
            'id' => $this->id,
            // Parent
            'parent_name' => $this->user ? $this->user->first_name.' '.$this->user->last_name : '',
            'email' => $this->email,
            'phone' => $this->phone,
            // Élève
            'student_name' => $this->student_name,
            'student_grade_level' => $student?->grade_level ? [
                'id' => $student->grade_level->id,
                'code' => $student->grade_level->code,
                'name_fr' => $student->grade_level->name_fr,
            ] : null,
            // Score
            'score_percent' => $this->score_percent,
            'result_level' => $this->result_level,
            // Dates
            'created_at' => $this->created_at,
            'attempt_date' => $this->attempt_date,
            // Statuts
            'status' => $profileStatus,
            'global_status' => $globalStatus,
            'user_status' => $userStatus,
            // Appel
            'call' => [
                'called_at' => $this->called_at,
                'notes' => $this->call_notes,
                'duration_minutes' => $this->call_duration_minutes,
            ],
            // Abonnement
            'subscription' => $subscription ? [
                'id' => $subscription->id,
                'status' => $subscription->status,
                'plan' => $subscription->plan ? [
                    'id' => $subscription->plan->id,
                    'name_fr' => $subscription->plan->name_fr,
                    'price_amount' => $subscription->plan->price_amount,
                    'currency_code' => $subscription->plan->currency_code,
                ] : null,
                'starts_at' => $subscription->starts_at,
                'ends_at' => $subscription->ends_at,
            ] : null,
            // Invitation
            'invitation' => $invitation ? [
                'id' => $invitation->id,
                'status' => $invitation->status,
                'delivery_channel' => $invitation->delivery_channel,
                'sent_at' => $invitation->sent_at,
                'expires_at' => $invitation->expires_at,
            ] : null,
            // Élèves
            'students' => $this->whenLoaded('students', fn () => $this->students->map(fn ($s) => [
                'id' => $s->id,
                'first_name' => $s->first_name,
                'last_name' => $s->last_name,
                'status' => $s->status->value,
            ])),
        ];
    }

    private function computeGlobalStatus(?string $profileStatus, $subscription, $invitation): string
    {
        // Le statut du profil parent est la source de vérité
        return $profileStatus ?? 'unknown';
    }
}
