<?php

namespace App\Http\Controllers\Api;

use App\Enums\AssessmentType;
use App\Enums\ParentProfileStatus;
use App\Enums\RoleCode;
use App\Enums\StudentProfileStatus;
use App\Enums\UserStatus;
use App\Features\PlacementTest\Services\PlacementAttemptService;
use App\Features\PlacementTest\Services\PlacementAttemptTokenService;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\Assessment;
use App\Models\GradeLevel;
use App\Models\ParentProfile;
use App\Models\Role;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function __construct(
        private readonly PlacementAttemptTokenService $attemptTokenService,
        private readonly PlacementAttemptService $attemptService,
    ) {}

    /**
     * Self-registration for the visitor funnel:
     * per-subject placement results -> parent fills the form -> account + student
     * + one graded attempt per subject assessment.
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $gradeLevel = GradeLevel::findOrFail($validated['grade_level_id']);

        try {
            $placementResults = $this->attemptTokenService->consumeRegistrationToken(
                $validated['placement_result_token'],
                $gradeLevel,
            );
        } catch (\InvalidArgumentException $exception) {
            return response()->json(['message' => $exception->getMessage()], 422);
        }

        $assessmentIds = array_column($placementResults, 'assessment_id');

        $assessmentsDB = Assessment::query()
            ->whereIn('id', $assessmentIds)
            ->where('assessment_type', AssessmentType::Placement->value)
            ->where('grade_level_id', $validated['grade_level_id'])
            ->where('is_published', true)
            ->get()
            ->keyBy('id');

        $assessments = [];
        foreach ($placementResults as $result) {
            $assessment = $assessmentsDB->get($result['assessment_id']);

            if ($assessment === null) {
                return response()->json([
                    'message' => 'Le test de positionnement est indisponible.',
                ], 422);
            }

            $assessments[] = $assessment;
        }

        try {
            $user = DB::transaction(function () use ($validated, $assessments, $placementResults): User {
                /** @var User $user */
                $user = User::create([
                    'first_name' => $validated['first_name'],
                    'last_name' => $validated['last_name'] ?? null,
                    'email' => $validated['email'] ?? null,
                    'phone' => $validated['phone'] ?? null,
                    'password' => Hash::make(Str::random(16)),
                    'status' => UserStatus::Pending->value,
                ]);

                $parentRole = Role::where('code', RoleCode::Parent->value)->first();
                if ($parentRole !== null) {
                    $user->roles()->attach($parentRole->id);
                }

                /** @var ParentProfile $parentProfile */
                $parentProfile = ParentProfile::create([
                    'user_id' => $user->id,
                    'preferred_contact_channel' => ! empty($validated['phone']) ? 'phone' : 'email',
                    'status' => ParentProfileStatus::PendingActivation,
                ]);

                /** @var StudentProfile $student */
                $student = StudentProfile::create([
                    'parent_profile_id' => $parentProfile->id,
                    'first_name' => $validated['student_first_name'],
                    'last_name' => $validated['student_last_name'] ?? null,
                    'date_of_birth' => $validated['student_date_of_birth'] ?? null,
                    'status' => StudentProfileStatus::Inactive->value,
                ]);

                foreach ($placementResults as $index => $result) {
                    $this->attemptService->recordGradedAttempt(
                        $assessments[$index],
                        $student,
                        $result['answers'],
                        $result['question_ids'] ?? null,
                    );
                }

                return $user;
            });
        } catch (\Throwable $e) {
            report($e);

            return response()->json([
                'message' => 'Une erreur est survenue lors de la création du compte.',
            ], 500);
        }

        return response()->json([
            'message' => 'Inscription enregistrée. Un conseiller pédagogique vous contactera.',
            'user' => new UserResource($user->load('roles', 'parentProfile')),
        ], 201);
    }

    /**
     * Login with e-mail or phone. Admin accounts access the back-office.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $loginField = filter_var($validated['login'], FILTER_VALIDATE_EMAIL) ? 'email' : 'phone';
        $user = User::where($loginField, $validated['login'])->first();

        if ($user === null || ! Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'Identifiants invalides.',
            ], 401);
        }

        if ($user->status === UserStatus::Suspended || $user->status === UserStatus::Archived) {
            return response()->json(['message' => 'Compte inactif ou suspendu.'], 403);
        }

        $user->update([
            'last_login_at' => now(),
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'access_token' => $token,
            'token_type' => 'Bearer',
            'user' => new UserResource($user->load('roles')),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Déconnecté avec succès.']);
    }
}
