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
        $invitation = $this->relationLoaded('accountInvitations') ? $this->accountInvitations->first() : null;
        $latestCall = $this->relationLoaded('calls') ? $this->calls->first() : null;

        // Statut global dérivé pour l'affichage admin
        $globalStatus = $this->computeGlobalStatus($profileStatus);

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
            'calls' => $this->whenLoaded('calls', fn () => $this->calls->map(fn ($call) => [
                'id' => $call->id,
                'direction' => $call->direction,
                'started_at' => $call->started_at,
                'ended_at' => $call->ended_at,
                'duration_seconds' => $call->duration_seconds,
                'outcome' => $call->outcome?->value,
                'notes' => $call->notes,
                'next_call_at' => $call->next_call_at,
                'admin_user_id' => $call->admin_user_id,
            ])),
            'call_summary' => $latestCall ? [
                'started_at' => $latestCall->started_at,
                'ended_at' => $latestCall->ended_at,
                'outcome' => $latestCall->outcome?->value,
                'next_call_at' => $latestCall->next_call_at,
                'attempt_count' => $this->calls->count(),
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

    private function computeGlobalStatus(?string $profileStatus): string
    {
        // Le statut du profil parent est la source de vérité
        return $profileStatus ?? 'unknown';
    }
}
