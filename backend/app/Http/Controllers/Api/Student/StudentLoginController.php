<?php

namespace App\Http\Controllers\Api\Student;

use App\Enums\StudentProfileStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Student\StudentCodeLoginRequest;
use App\Services\StudentAccessService;
use Illuminate\Http\JsonResponse;

class StudentLoginController extends Controller
{
    public function __construct(
        private readonly StudentAccessService $studentAccessService,
    ) {}

    /**
     * Connexion élève via code à 6 chiffres
     */
    public function login(StudentCodeLoginRequest $request): JsonResponse
    {
        $code = $request->validated()['code'];

        $token = app(StudentAccessService::class)->loginStudentWithCode($code);

        if (! $token) {
            return response()->json([
                'message' => 'Code invalide ou expiré.',
            ], 401);
        }

        return response()->json([
            'access_token' => $token,
            'token_type' => 'Bearer',
        ]);
    }

    /**
     * Contenu d'apprentissage pour l'élève connecté
     */
    public function learningContent(Request $request): JsonResponse
    {
        $user = $request->user();

        // Si connecté via code élève, le user est le parent
        // Il faut récupérer l'élève via le code
        if ($request->hasHeader('X-Student-Code')) {
            $code = $request->header('X-Student-Code');
            $parent = app(StudentAccessService::class)->verifyStudentCode($request->header('X-Student-Code'));

            if (! $parent) {
                return response()->json([
                    'message' => 'Code élève invalide.',
                ], 401);
            }

            $students = app(StudentAccessService::class)->getAccessibleStudents($parent);
        } else {
            // Connecté en tant que parent directement
            $parent = $user->parentProfile;
            $students = $parent ? $parent->students()
                ->where('status', StudentProfileStatus::Active)
                ->with(['enrollments.program', 'enrollments.subscriptionPlan'])
                ->get() : collect();
        }

        return response()->json([
            'data' => [
                'students' => $students,
            ],
        ]);
    }
}
