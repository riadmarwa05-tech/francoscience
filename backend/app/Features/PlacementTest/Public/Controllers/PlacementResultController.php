<?php

namespace App\Features\PlacementTest\Public\Controllers;

use App\Features\PlacementTest\Models\PlacementTest;
use App\Features\PlacementTest\Public\Requests\EvaluatePlacementTestRequest;
use App\Features\PlacementTest\Resources\PlacementResultResource;
use App\Features\PlacementTest\Services\PlacementAttemptTokenService;
use App\Features\PlacementTest\Services\PlacementEvaluationService;
use App\Http\Controllers\Controller;
use App\Models\GradeLevel;
use Illuminate\Http\JsonResponse;

class PlacementResultController extends Controller
{
    public function __construct(
        private readonly PlacementEvaluationService $evaluationService,
        private readonly PlacementAttemptTokenService $attemptTokenService,
    ) {}

    /**
     * Evaluate visitor's answers per subject and return per-subject results.
     */
    public function evaluate(EvaluatePlacementTestRequest $request, GradeLevel $gradeLevel): JsonResponse
    {
        try {
            $attemptAssessments = collect($this->attemptTokenService->attemptAssessments(
                $request->validated()['placement_token'],
                $gradeLevel,
            ))->keyBy('assessment_id');
        } catch (\InvalidArgumentException $exception) {
            return response()->json(['message' => $exception->getMessage()], 422);
        }

        $submittedResults = $request->validated()['results'];
        if (count($submittedResults) !== $attemptAssessments->count()) {
            return response()->json(['message' => 'Tous les tests de la tentative doivent être soumis.'], 422);
        }

        $results = [];
        $registrationResults = [];

        foreach ($submittedResults as $result) {
            $attemptAssessment = $attemptAssessments->get($result['assessment_id']);
            if ($attemptAssessment === null) {
                return response()->json(['message' => 'Un test soumis ne fait pas partie de cette tentative.'], 422);
            }

            $assessment = PlacementTest::query()
                ->where('id', $result['assessment_id'])
                ->where('grade_level_id', $gradeLevel->id)
                ->where('is_published', true)
                ->with('subject')
                ->first();

            if ($assessment === null) {
                return response()->json([
                    'message' => 'Un des tests soumis est indisponible.',
                ], 422);
            }

            $evaluation = $this->evaluationService->evaluate(
                $assessment,
                $result['answers'],
                $attemptAssessment['question_ids'],
            );

            $registrationResults[] = [
                'assessment_id' => $assessment->id,
                'answers' => $result['answers'],
                'question_ids' => $attemptAssessment['question_ids'],
            ];

            $results[] = [
                'assessment_id' => $assessment->id,
                'subject' => [
                    'id' => $assessment->subject?->id,
                    'code' => $assessment->subject?->code,
                    'name_fr' => $assessment->subject?->name_fr,
                    'name_ar' => $assessment->subject?->name_ar,
                ],
                'score_points' => $evaluation['score_points'],
                'max_points' => $evaluation['max_points'],
                'score_percent' => $evaluation['score_percent'],
                'result_level' => $evaluation['result_level']->value,
            ];
        }

        return response()->json([
            'data' => [
                'results' => PlacementResultResource::collection($results),
                'placement_result_token' => $this->attemptTokenService->createRegistrationToken($gradeLevel, $registrationResults),
            ],
        ]);
    }
}
