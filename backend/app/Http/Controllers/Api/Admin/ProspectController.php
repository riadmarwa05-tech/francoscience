<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\AssessmentType;
use App\Enums\ParentProfileStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ConfirmCallRequest;
use App\Http\Requests\Admin\SendInvitationRequest;
use App\Http\Requests\Admin\VerifyPaymentRequest;
use App\Http\Resources\ProspectResource;
use App\Models\AssessmentAttempt;
use App\Models\AuditLog;
use App\Models\InvitationTemplate;
use App\Models\ParentProfile;
use App\Services\ParentInvitationService;
use App\Services\ParentOfferService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ProspectController extends Controller
{
    public function __construct(
        private readonly ParentInvitationService $invitationService,
        private readonly ParentOfferService $offerService,
    ) {}

    /**
     * Liste des prospects avec filtres
     */
    public function index(Request $request): JsonResponse
    {
        $query = ParentProfile::query()
            ->with([
                'user',
                'students.attempts.assessment.subject',
                'subscriptions.plan',
                'accountInvitations' => fn ($q) => $q->latest(),
            ])
            ->orderBy('created_at', 'desc');

        // Filtres par statut global
        if ($request->has('status')) {
            $status = $request->status;
            // Compatibilité frontend : "pending" -> "pending_activation"
            if ($status === 'pending') {
                $status = 'pending_activation';
            }
            $query->where('status', $status);
        }

        // Filtre par statut global dérivé (pour UI)
        if ($request->has('global_status')) {
            $globalStatus = $request->global_status;

            // Compatibilité frontend : "pending" -> "pending_activation"
            if ($globalStatus === 'pending') {
                $globalStatus = 'pending_activation';
            }

            $query->where('status', $globalStatus);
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
     * Enregistre les notes d'appel admin (sans changer le statut)
     */
    public function confirmCall(ConfirmCallRequest $request, int $id): JsonResponse
    {
        $parent = ParentProfile::with('user')->findOrFail($id);

        if ($parent->status !== ParentProfileStatus::PendingActivation) {
            return response()->json([
                'message' => 'Ce prospect ne peut pas être contacté (statut invalide).',
            ], 422);
        }

        $validated = $request->validated();

        $parent->update([
            'called_at' => now(),
            'call_notes' => $validated['notes'] ?? null,
            'call_duration_minutes' => $validated['call_duration_minutes'] ?? null,
        ]);

        AuditLog::create([
            'actor_user_id' => request()->user()?->id,
            'event_type' => 'call_confirmed',
            'auditable_type' => ParentProfile::class,
            'auditable_id' => $parent->id,
            'new_values' => [
                'call_notes' => $validated['notes'] ?? null,
            ],
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
        ]);

        return response()->json([
            'message' => 'Appel enregistré.',
            'data' => $parent->fresh(),
        ]);
    }

    /**
     * Envoie l'invitation (email/WhatsApp)
     */
    public function sendInvitation(SendInvitationRequest $request, int $id): JsonResponse
    {
        $parent = ParentProfile::with('user')->findOrFail($id);

        if (! in_array($parent->status, [ParentProfileStatus::PendingActivation, ParentProfileStatus::Invited], true)) {
            return response()->json([
                'message' => 'L\'utilisateur n\'est pas dans un statut permettant l\'envoi d\'une invitation.',
            ], 422);
        }

        $channels = $request->validated()['channels'];

        // Get the default registration template
        $template = InvitationTemplate::where('name', "Invitation d'inscription (Défaut)")->first();

        app(ParentInvitationService::class)->sendInvitation($parent, $channels, $template?->id);

        return response()->json([
            'message' => 'Invitation envoyée avec succès.',
            'data' => $parent->fresh(),
        ]);
    }

    /**
     * Supprime définitivement un prospect qui ne souhaite pas continuer.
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
     * Liste des paiements en attente de validation
     */
    public function pendingPayments(Request $request): JsonResponse
    {
        $parents = ParentProfile::query()
            ->whereHas('subscriptions.paymentProofs', function ($q) {
                $q->where('status', 'submitted');
            })
            ->with(['user', 'subscriptions.plan', 'students'])
            ->paginate(20);

        return response()->json([
            'data' => $parents,
        ]);
    }

    /**
     * Valide ou rejette un paiement
     */
    public function verifyPayment(VerifyPaymentRequest $request, int $id): JsonResponse
    {
        $parent = ParentProfile::findOrFail($id);

        $pendingSubscription = $parent->subscriptions()
            ->whereHas('paymentProofs', function ($q) {
                $q->where('status', 'submitted');
            })->first();

        if (! $pendingSubscription) {
            return response()->json([
                'message' => 'Ce paiement n\'est pas en attente de validation.',
            ], 422);
        }

        $validated = $request->validated();
        $approved = $validated['action'] === 'approve';
        $rejectionReason = $validated['rejection_reason'] ?? null;

        app(ParentOfferService::class)->verifyPayment($pendingSubscription, $approved, $validated['rejection_reason'] ?? null);

        $message = $approved
            ? 'Paiement validé. Inscriptions créées.'
            : 'Paiement rejeté.';

        return response()->json([
            'message' => $message,
            'data' => $parent->fresh(),
        ]);
    }

    /**
     * Détail d'un prospect
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $parent = ParentProfile::with(['user', 'students', 'subscriptions.plan'])->findOrFail($id);

        return response()->json([
            'data' => (new ProspectResource($parent))->toArray($request),
        ]);
    }

    /**
     * Met à jour un prospect (ex: changer statut manuellement)
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $parent = ParentProfile::with('user')->findOrFail($id);

        $validated = $request->validate([
            'status' => ['sometimes', Rule::enum(ParentProfileStatus::class)],
        ]);

        if (isset($validated['status'])) {
            $parent->update(['status' => $validated['status']]);
        }

        return response()->json([
            'data' => (new ProspectResource($parent->fresh()))->toArray($request),
        ]);
    }

    /**
     * Tentatives d'évaluation d'un prospect (par élève)
     */
    public function attempts(int $id): JsonResponse
    {
        $parent = ParentProfile::with('students')->findOrFail($id);

        $attempts = $parent->students->flatMap(function ($student) {
            $attempts = AssessmentAttempt::query()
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
                    'answers.question',
                    'answers.selectedOption',
                ])
                ->get();

            $attempts->each(function ($attempt) {
                $attempt->load('assessment.subject:id,code,name_fr,name_ar');
            });

            return $attempts->map(function ($attempt) use ($student) {
                $assessment = $attempt->assessment;
                $subject = $assessment ? $assessment->subject : null;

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
                        'id' => $subject->id ?? null,
                        'code' => $subject->code ?? null,
                        'name_fr' => $subject->name_fr ?? null,
                    ] : null,
                    'score_percent' => $attempt->score_percent,
                    'score_points' => $attempt->score_points,
                    'max_points' => $attempt->max_points,
                    'result_level' => $attempt->result_level?->value,
                    'submitted_at' => $attempt->submitted_at,
                    'graded_at' => $attempt->graded_at,
                    'questions' => $attempt->answers->map(function ($answer) {
                        return [
                            'id' => $answer->id,
                            'question_id' => $answer->question_id,
                            'prompt_fr' => $answer->question->prompt_fr ?? null,
                            'question_type' => $answer->question->question_type ?? null,
                            'is_correct' => $answer->is_correct,
                            'points_awarded' => $answer->points_awarded,
                            'options' => $answer->question->options->map(function ($option) {
                                return [
                                    'id' => $option->id,
                                    'option_text_fr' => $option->option_text_fr,
                                    'is_correct' => $option->is_correct,
                                ];
                            })->values(),
                        ];
                    }),
                ];
            });
        });

        return response()->json([
            'data' => [
                'parent_name' => $parent->user ? $parent->user->first_name.' '.$parent->user->last_name : '',
                'student_name' => $parent->students->first() ? $parent->students->first()->first_name.' '.$parent->students->first()->last_name : '',
                'attempts' => $attempts,
            ],
        ]);
    }

    /**
     * Historique des invitations envoyées avec leur contenu
     */
    public function invitations(int $id): JsonResponse
    {
        $parent = ParentProfile::with('user')->findOrFail($id);

        $invitations = AccountInvitation::where('user_id', $parent->user_id)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($invitation) {
                return [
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
                ];
            });

        return response()->json([
            'data' => [
                'parent_name' => $parent->user ? $parent->user->first_name.' '.$parent->user->last_name : '',
                'invitations' => $invitations,
            ],
        ]);
    }
}
