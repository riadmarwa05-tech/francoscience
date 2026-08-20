<?php

namespace App\Http\Resources\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * CRM row: a self-registered parent, its child and the latest placement attempt.
 */
class ProspectResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $student = $this->parentProfile?->students->first();
        $attempt = $student?->attempts->first();

        return [
            'id' => $this->id,
            'parent_name' => trim($this->first_name.' '.($this->last_name ?? '')),
            'email' => $this->email,
            'phone' => $this->phone,
            'student_name' => $student
                ? trim($student->first_name.' '.($student->last_name ?? ''))
                : null,
            'student_public_id' => $student?->public_id,
            'score_percent' => $attempt?->score_percent !== null
                ? (float) $attempt->score_percent
                : null,
            'result_level' => $attempt?->result_level,
            'attempt_id' => $attempt?->id,
            'attempt_date' => $attempt?->submitted_at?->format('Y-m-d H:i'),
            'status' => $this->status,
            'created_at' => $this->created_at?->format('Y-m-d H:i'),
        ];
    }
}
