<?php

namespace App\Features\PlacementTest\Public\Controllers;

use App\Enums\AssessmentType;
use App\Features\PlacementTest\Models\PlacementTest;
use App\Features\PlacementTest\Resources\PlacementTestResource;
use App\Http\Controllers\Controller;
use App\Models\GradeLevel;
use Illuminate\Http\JsonResponse;

class PlacementTestController extends Controller
{
    /**
     * List all active grade levels available for placement test.
     */
    public function gradeLevels(): JsonResponse
    {
        $levels = \App\Models\GradeLevel::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get(['id', 'code', 'name_fr', 'name_ar']);

        return response()->json(['data' => $levels]);
    }

    /**
     * Get the full placement test for a grade level:
     * all published subject assessments (10 random questions each).
     */
    public function placement(\App\Models\GradeLevel $gradeLevel): JsonResponse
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

        $blocks = $assessments->map(function (PlacementTest $assessment) {
            $questions = $assessment->questions()
                ->with('options')
                ->inRandomOrder()
                ->limit(\App\Services\AssessmentService::QUESTIONS_PER_SUBJECT)
                ->get();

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
                'questions' => \App\Http\Resources\Public\AssessmentQuestionResource::collection($questions),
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
            ],
        ]);
    }
}