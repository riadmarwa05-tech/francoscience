<?php

namespace App\Features\PlacementTest\Public\Controllers;

use App\Features\PlacementTest\Models\PlacementTest;
use App\Features\PlacementTest\Services\PlacementAttemptTokenService;
use App\Features\PlacementTest\Services\PlacementEvaluationService;
use App\Http\Controllers\Controller;
use App\Http\Resources\Public\AssessmentQuestionResource;
use App\Models\GradeLevel;
use Illuminate\Http\JsonResponse;

class PlacementTestController extends Controller
{
    public function __construct(
        private readonly PlacementAttemptTokenService $attemptTokenService,
    ) {}

    /**
     * List all active grade levels available for placement test.
     */
    public function gradeLevels(): JsonResponse
    {
        $levels = GradeLevel::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get(['id', 'code', 'name_fr', 'name_ar']);

        return response()->json(['data' => $levels]);
    }

    /**
     * Get the full placement test for a grade level:
     * all published subject assessments (10 random questions each).
     */
    public function placement(GradeLevel $gradeLevel): JsonResponse
    {
        $assessments = PlacementTest::query()
            ->where('grade_level_id', $gradeLevel->id)
            ->where('is_published', true)
            ->with('subject')
            ->orderBy('subject_id')
            ->get();

        if ($assessments->isEmpty()) {
            return response()->json([
                'message' => 'Aucun test de positionnement disponible pour ce niveau.',
            ], 404);
        }

        $attemptAssessments = [];
        $blocks = $assessments->map(function (PlacementTest $assessment) use (&$attemptAssessments) {
            $questions = $assessment->questions()
                ->with('options')
                ->inRandomOrder()
                ->limit($assessment->questions_per_attempt ?? PlacementEvaluationService::QUESTIONS_PER_SUBJECT)
                ->get();

            $attemptAssessments[] = [
                'assessment_id' => $assessment->id,
                'question_ids' => $questions->pluck('id')->map(fn (int $id): int => $id)->all(),
            ];

            return [
                'assessment_id' => $assessment->id,
                'title_fr' => $assessment->title_fr,
                'title_ar' => $assessment->title_ar,
                'subject' => [
                    'id' => $assessment->subject?->id,
                    'code' => $assessment->subject?->code,
                    'name_fr' => $assessment->subject?->name_fr,
                    'name_ar' => $assessment->subject?->name_ar,
                ],
                'questions' => AssessmentQuestionResource::collection($questions),
            ];
        });

        return response()->json([
            'data' => [
                'grade_level' => [
                    'id' => $gradeLevel->id,
                    'code' => $gradeLevel->code,
                    'name_fr' => $gradeLevel->name_fr,
                    'name_ar' => $gradeLevel->name_ar,
                ],
                'assessments' => $blocks,
                'placement_token' => $this->attemptTokenService->createAttemptToken($gradeLevel, $attemptAssessments),
            ],
        ]);
    }
}
