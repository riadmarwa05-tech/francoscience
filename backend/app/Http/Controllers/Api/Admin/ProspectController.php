<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\RoleCode;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateProspectRequest;
use App\Http\Resources\Admin\ProspectResource;
use App\Models\AssessmentAttempt;
use App\Models\AssessmentAttemptAnswer;
use App\Models\AssessmentOption;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProspectController extends Controller
{
    /**
     * CRM queue: self-registered parents with their child and latest placement
     * attempt, so agents know who to contact. Accepts an optional comma-separated
     * `status` filter.
     */
    public function index(Request $request): JsonResponse
    {
        $query = User::query()
            ->whereHas('roles', fn ($q) => $q->where('code', RoleCode::Parent->value))
            ->with([
                'parentProfile.students.attempts' => fn ($q) => $q->latest('id'),
            ]);

        if ($request->filled('status')) {
            $query->whereIn('status', explode(',', (string) $request->query('status')));
        }

        $prospects = $query->latest('created_at')->paginate(50)->withQueryString();

        return response()->json([
            'data' => ProspectResource::collection($prospects),
            'meta' => [
                'total' => $prospects->total(),
                'per_page' => $prospects->perPage(),
                'current_page' => $prospects->currentPage(),
                'last_page' => $prospects->lastPage(),
            ],
        ]);
    }

    /**
     * Update the CRM status of a prospect (contacted, activated, ...).
     */
    public function update(UpdateProspectRequest $request, User $user): JsonResponse
    {
        $user->update(['status' => $request->validated()['status']]);

        return response()->json([
            'message' => 'Statut mis à jour.',
            'data' => new ProspectResource($user->load('parentProfile.students.attempts')),
        ]);
    }

    /**
     * Full placement result of a prospect: every graded attempt grouped per
     * subject, with the questions, the selected answers and the points awarded.
     */
    public function attempts(Request $request, User $user): JsonResponse
    {
        /** @var StudentProfile|null $student */
        $student = $user->parentProfile?->students()
            ->with([
                'attempts' => fn ($q) => $q
                    ->where('status', 'graded')
                    ->with(['assessment.gradeLevel', 'assessment.subject']),
                'attempts.answers' => fn ($q) => $q->with(['question.options', 'selectedOption']),
            ])
            ->first();

        if ($student === null) {
            return response()->json(['data' => null]);
        }

        $attempts = $student->attempts
            ->map(function (AssessmentAttempt $attempt): array {
                return [
                    'id' => $attempt->id,
                    'assessment_id' => $attempt->assessment_id,
                    'title_fr' => $attempt->assessment->title_fr,
                    'title_ar' => $attempt->assessment->title_ar,
                    'grade_level' => $attempt->assessment->gradeLevel !== null ? [
                        'id' => $attempt->assessment->gradeLevel->id,
                        'code' => $attempt->assessment->gradeLevel->code,
                        'name_fr' => $attempt->assessment->gradeLevel->name_fr,
                    ] : null,
                    'subject' => $attempt->assessment->subject !== null ? [
                        'id' => $attempt->assessment->subject->id,
                        'code' => $attempt->assessment->subject->code,
                        'name_fr' => $attempt->assessment->subject->name_fr,
                    ] : null,
                    'score_points' => $attempt->score_points !== null ? (float) $attempt->score_points : null,
                    'max_points' => $attempt->max_points !== null ? (float) $attempt->max_points : null,
                    'score_percent' => $attempt->score_percent !== null ? (float) $attempt->score_percent : null,
                    'result_level' => $attempt->result_level,
                    'submitted_at' => $attempt->submitted_at?->format('Y-m-d H:i'),
                    'questions' => $attempt->answers
                        ->map(fn (AssessmentAttemptAnswer $answer): array => [
                            'question_id' => $answer->question_id,
                            'question_type' => $answer->question?->question_type,
                            'prompt_fr' => $answer->question?->prompt_fr,
                            'prompt_ar' => $answer->question?->prompt_ar,
                            'points' => $answer->question?->points !== null ? (float) $answer->question->points : null,
                            'options' => $answer->question?->options
                                ->map(fn (AssessmentOption $option): array => [
                                    'id' => $option->id,
                                    'option_text_fr' => $option->option_text_fr,
                                    'is_correct' => (bool) $option->is_correct,
                                ])
                                ->values()
                                ->all() ?? [],
                            'selected_option_id' => $answer->selected_option_id,
                            'answer_text' => $answer->answer_text,
                            'is_correct' => $answer->is_correct,
                            'points_awarded' => $answer->points_awarded !== null ? (float) $answer->points_awarded : null,
                        ])
                        ->values()
                        ->all(),
                ];
            })
            ->values()
            ->all();

        return response()->json([
            'data' => [
                'parent_name' => trim($user->first_name.' '.($user->last_name ?? '')),
                'email' => $user->email,
                'phone' => $user->phone,
                'student_name' => trim($student->first_name.' '.($student->last_name ?? '')),
                'status' => $user->status,
                'attempts' => $attempts,
            ],
        ]);
    }
}
