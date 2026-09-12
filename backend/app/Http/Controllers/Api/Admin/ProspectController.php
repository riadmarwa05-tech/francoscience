<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\AssessmentType;
use App\Enums\ParentProfileStatus;
use App\Enums\ProspectCallOutcome;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CompleteProspectCallRequest;
use App\Http\Requests\Admin\ReactivateProspectRequest;
use App\Http\Requests\Admin\StartProspectCallRequest;
use App\Http\Resources\ProspectResource;
use App\Models\AccountInvitation;
use App\Models\AssessmentAttempt;
use App\Models\AuditLog;
use App\Models\InvitationTemplate;
use App\Models\ParentProfile;
use App\Models\ProspectCall;
use App\Services\ParentInvitationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProspectController extends Controller
{
    public function __construct(
        private readonly ParentInvitationService $invitationService,
    ) {}

    /**
     * Liste des prospects avec filtres et recherche.
     */
    public function index(Request $request): JsonResponse
    {
        $query = ParentProfile::query()
            ->with([
                'user',
                'students.attempts.assessment.subject',
                'accountInvitations' => fn ($q) => $q->latest(),
                'calls' => fn ($q) => $q->latest('started_at'),
            ])
            ->orderBy('created_at', 'desc');

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('global_status')) {
            $query->where('status', $request->global_status);
        }

        if ($request->has('search')) {
            $search = $request->search;
            $query->whereHas('user', function ($q) use ($search) {
                $q->where('first_name', 'like', "%{$search}%")
                    ->orWhere('last_name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        $prospects = $query->paginate(20);

        return ProspectResource::collection($prospects)->response()
            ->setStatusCode(200);
    }

    /**
     * Détail d'un prospect.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $parent = ParentProfile::with(['user', 'students', 'calls' => fn ($q) => $q->latest('started_at')])->findOrFail($id);

        return response()->json([
            'data' => (new ProspectResource($parent))->toArray($request),
        ]);
    }

    public function startCall(StartProspectCallRequest $request, int $id): JsonResponse
    {
        $parent = ParentProfile::findOrFail($id);

        if (! in_array($parent->status, [
            ParentProfileStatus::ToContact,
            ParentProfileStatus::CallbackScheduled,
            ParentProfileStatus::NotInterested,
        ], true)) {
            return response()->json([
                'message' => 'Ce prospect ne peut pas être appelé dans son statut actuel.',
            ], 422);
        }

        if (ProspectCall::where('parent_profile_id', $parent->id)->whereNull('ended_at')->exists()) {
            return response()->json([
                'message' => 'Un appel est déjà en cours pour ce prospect.',
            ], 422);
        }

        $validated = $request->validated();

        $call = ProspectCall::create([
            'parent_profile_id' => $parent->id,
            'admin_user_id' => $request->user()->id,
            'direction' => $validated['direction'] ?? 'outbound',
            'started_at' => now(),
        ]);

        AuditLog::create([
            'actor_user_id' => $request->user()->id,
            'event_type' => 'prospect_call_started',
            'auditable_type' => ProspectCall::class,
            'auditable_id' => $call->id,
            'new_values' => [
                'started_at' => $call->started_at,
                'direction' => $call->direction,
            ],
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json([
            'message' => 'Appel démarré.',
            'data' => $call,
        ], 201);
    }

    public function reactivate(ReactivateProspectRequest $request, int $id): JsonResponse
    {
        $parent = ParentProfile::findOrFail($id);

        if ($parent->status !== ParentProfileStatus::NotInterested) {
            return response()->json(['message' => 'Seul un prospect archivé peut être réactivé.'], 422);
        }

        $parent->update(['status' => ParentProfileStatus::ToContact]);

        AuditLog::create([
            'actor_user_id' => $request->user()->id,
            'event_type' => 'prospect_reactivated',
            'auditable_type' => ParentProfile::class,
            'auditable_id' => $parent->id,
            'old_values' => ['status' => ParentProfileStatus::NotInterested->value],
            'new_values' => [
                'status' => ParentProfileStatus::ToContact->value,
                'reason' => $request->validated()['reason'],
            ],
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json([
            'message' => 'Prospect réactivé. Un nouvel appel doit être enregistré.',
            'data' => $parent->fresh(),
        ]);
    }

    public function completeCall(CompleteProspectCallRequest $request, int $id, int $callId): JsonResponse
    {
        $parent = ParentProfile::findOrFail($id);
        $call = ProspectCall::where('parent_profile_id', $parent->id)
            ->where('admin_user_id', $request->user()->id)
            ->findOrFail($callId);

        $validated = $request->validated();
        $endedAt = $call->ended_at ?? now();
        $outcome = ProspectCallOutcome::from($validated['outcome']);
        $invitationSent = true;

        DB::transaction(function () use ($call, $parent, $validated, $endedAt, $outcome, $request, &$invitationSent): void {
            $call->update([
                'direction' => $validated['direction'] ?? $call->direction,
                'ended_at' => $call->ended_at ?? $endedAt,
                'duration_seconds' => $call->duration_seconds ?? max(0, $call->started_at->diffInSeconds($endedAt)),
                'outcome' => $outcome,
                'notes' => $validated['notes'] ?? null,
                'next_call_at' => $validated['next_call_at'] ?? null,
            ]);

            $newStatus = match ($outcome) {
                ProspectCallOutcome::Interested => ParentProfileStatus::ToContact,
                ProspectCallOutcome::NotInterested, ProspectCallOutcome::WrongNumber => ParentProfileStatus::NotInterested,
                ProspectCallOutcome::CallbackRequested => ParentProfileStatus::CallbackScheduled,
                ProspectCallOutcome::NoAnswer => ! empty($validated['next_call_at'])
                    ? ParentProfileStatus::CallbackScheduled
                    : ParentProfileStatus::ToContact,
                ProspectCallOutcome::Unclear => ParentProfileStatus::ToContact,
            };

            $oldStatus = $parent->status?->value;
            $parent->update(['status' => $newStatus]);

            if ($outcome === ProspectCallOutcome::Interested) {
                $template = InvitationTemplate::where('name', "Invitation d'inscription (Défaut)")->first();
                $invitationSent = $this->invitationService->sendInvitation($parent->fresh('user'), ['email'], $template?->id);
            }

            AuditLog::create([
                'actor_user_id' => $request->user()->id,
                'event_type' => 'prospect_call_completed',
                'auditable_type' => ProspectCall::class,
                'auditable_id' => $call->id,
                'old_values' => ['status' => $oldStatus],
                'new_values' => [
                    'status' => $parent->fresh()->status?->value,
                    'outcome' => $outcome->value,
                    'notes' => $validated['notes'] ?? null,
                    'next_call_at' => $validated['next_call_at'] ?? null,
                ],
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);
        });

        if ($outcome === ProspectCallOutcome::Interested && ! $invitationSent) {
            return response()->json([
                'message' => 'L’invitation n’a pas été envoyée. Vérifiez la configuration Resend et l’adresse du destinataire.',
                'data' => $parent->fresh(),
            ], 422);
        }

        return response()->json([
            'message' => $outcome === ProspectCallOutcome::Interested
                ? 'Invitation envoyée avec succès.'
                : 'Appel clôturé.',
            'data' => $parent->fresh(),
        ]);
    }

    public function stopCall(Request $request, int $id, int $callId): JsonResponse
    {
        $call = ProspectCall::where('parent_profile_id', $id)
            ->where('admin_user_id', $request->user()->id)
            ->whereNull('ended_at')
            ->findOrFail($callId);

        $endedAt = now();
        $call->update([
            'ended_at' => $endedAt,
            'duration_seconds' => max(0, $call->started_at->diffInSeconds($endedAt)),
        ]);

        AuditLog::create([
            'actor_user_id' => $request->user()->id,
            'event_type' => 'prospect_call_stopped',
            'auditable_type' => ProspectCall::class,
            'auditable_id' => $call->id,
            'new_values' => [
                'ended_at' => $endedAt,
                'duration_seconds' => $call->duration_seconds,
            ],
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json([
            'message' => 'Compteur arrêté. Choisissez maintenant le résultat de l’appel.',
            'data' => $call->fresh(),
        ]);
    }

    public function cancelCall(Request $request, int $id, int $callId): JsonResponse
    {
        $call = ProspectCall::where('parent_profile_id', $id)
            ->where('admin_user_id', $request->user()->id)
            ->whereNull('ended_at')
            ->findOrFail($callId);

        AuditLog::create([
            'actor_user_id' => $request->user()->id,
            'event_type' => 'prospect_call_cancelled',
            'auditable_type' => ProspectCall::class,
            'auditable_id' => $call->id,
            'new_values' => ['cancelled_at' => now()],
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        $call->delete();

        return response()->json(['message' => 'Appel annulé.']);
    }

    /**
     * Supprime définitivement un prospect.
     */
    public function destroy(int $id): JsonResponse
    {
        $parent = ParentProfile::with('user')->findOrFail($id);

        DB::transaction(function () use ($parent): void {
            $user = $parent->user;

            $parent->students()->withTrashed()->get()->each(
                fn ($student): bool => $student->forceDelete(),
            );
            $parent->forceDelete();
            $user?->forceDelete();
        });

        return response()->json([
            'message' => 'Le prospect a été supprimé définitivement.',
        ]);
    }

    /**
     * Tentatives d'évaluation d'un prospect (par élève).
     */
    public function attempts(int $id): JsonResponse
    {
        $parent = ParentProfile::with(['user', 'students', 'calls' => fn ($q) => $q->latest('started_at')])->findOrFail($id);

        $attempts = $parent->students->flatMap(function ($student) {
            return AssessmentAttempt::query()
                ->where('student_profile_id', $student->id)
                ->whereHas('assessment', function ($query) {
                    $query->where('assessment_type', AssessmentType::Placement->value);
                })
                ->with([
                    'assessment' => function ($query) {
                        $query->with([
                            'subject:id,code,name_fr,name_ar',
                            'gradeLevel:id,code,name_fr',
                        ]);
                    },
                    'answers.question.options',
                    'answers.selectedOption',
                ])
                ->get()
                ->map(function ($attempt) use ($student) {
                    $assessment = $attempt->assessment;
                    $subject = $assessment?->subject;

                    return [
                        'id' => $attempt->id,
                        'assessment_id' => $assessment?->id,
                        'title_fr' => $assessment?->title_fr,
                        'title_ar' => $assessment?->title_ar,
                        'grade_level' => $assessment?->gradeLevel,
                        'student' => [
                            'id' => $student->id,
                            'first_name' => $student->first_name,
                            'last_name' => $student->last_name,
                        ],
                        'subject' => $subject ? [
                            'id' => $subject->id,
                            'code' => $subject->code,
                            'name_fr' => $subject->name_fr,
                        ] : null,
                        'score_percent' => $attempt->score_percent,
                        'score_points' => $attempt->score_points,
                        'max_points' => $attempt->max_points,
                        'result_level' => $attempt->result_level?->value,
                        'submitted_at' => $attempt->submitted_at,
                        'graded_at' => $attempt->graded_at,
                        'questions' => $attempt->answers->map(fn ($answer) => [
                            'id' => $answer->id,
                            'question_id' => $answer->question_id,
                            'prompt_fr' => $answer->question->prompt_fr ?? null,
                            'question_type' => $answer->question->question_type ?? null,
                            'is_correct' => $answer->is_correct,
                            'points_awarded' => $answer->points_awarded,
                            'options' => $answer->question->options->map(fn ($option) => [
                                'id' => $option->id,
                                'option_text_fr' => $option->option_text_fr,
                                'is_correct' => $option->is_correct,
                            ])->values(),
                        ]),
                    ];
                });
        });

        return response()->json([
            'data' => [
                'parent_name' => $parent->user ? $parent->user->first_name.' '.$parent->user->last_name : '',
                'student_name' => $parent->students->first() ? $parent->students->first()->first_name.' '.$parent->students->first()->last_name : '',
                'calls' => $parent->calls->map(fn ($call) => [
                    'id' => $call->id,
                    'direction' => $call->direction,
                    'started_at' => $call->started_at,
                    'ended_at' => $call->ended_at,
                    'duration_seconds' => $call->duration_seconds,
                    'outcome' => $call->outcome?->value,
                    'notes' => $call->notes,
                    'next_call_at' => $call->next_call_at,
                    'admin_user_id' => $call->admin_user_id,
                ]),
                'attempts' => $attempts,
            ],
        ]);
    }

    /**
     * Historique des invitations envoyées avec leur contenu.
     */
    public function invitations(int $id): JsonResponse
    {
        $parent = ParentProfile::with('user')->findOrFail($id);

        $invitations = AccountInvitation::where('user_id', $parent->user_id)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn ($invitation) => [
                'id' => $invitation->id,
                'status' => $invitation->status,
                'delivery_channel' => $invitation->delivery_channel,
                'destination' => $invitation->destination,
                'template_name' => $invitation->template_name,
                'subject' => $invitation->subject,
                'body' => $invitation->body,
                'sent_at' => $invitation->sent_at,
                'accepted_at' => $invitation->accepted_at,
                'expires_at' => $invitation->expires_at,
                'created_at' => $invitation->created_at,
            ]);

        return response()->json([
            'data' => [
                'parent_name' => $parent->user ? $parent->user->first_name.' '.$parent->user->last_name : '',
                'invitations' => $invitations,
            ],
        ]);
    }
}
