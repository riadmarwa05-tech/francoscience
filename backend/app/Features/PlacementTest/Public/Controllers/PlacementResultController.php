<?php

namespace App\Features\PlacementTest\Public\Controllers;

use App\Features\PlacementTest\Models\PlacementTest;
use App\Features\PlacementTest\Resources\PlacementResultResource;
use App\Features\PlacementTest\Services\PlacementEvaluationService;
use App\Http\Controllers\Controller;
use App\Models\GradeLevel;
use App\Features\PlacementTest\Public\Requests\EvaluatePlacementTestRequest;
use Illuminate\Http\JsonResponse;

class PlacementResultController extends Controller
{
    public function __construct(
        private readonly PlacementEvaluationService $evaluationService,
    ) {}

    /**
     * Evaluate visitor's answers per subject and return per-subject results.
     */
    public function evaluate(EvaluatePlacementTestRequest $request, \App\Models\GradeLevel $gradeLevel): JsonResponse
    {
        $results = [];

        foreach ($request->validated()['results'] as $result) {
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
                $result['question_ids'] ?? null,
            );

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

        return PlacementResultResource::collection($results)->response()
            ->setStatusCode(200);
    }
}