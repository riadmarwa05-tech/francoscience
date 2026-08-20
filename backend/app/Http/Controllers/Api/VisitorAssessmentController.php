<?php

namespace App\Http\Controllers\Api;

use App\Enums\AssessmentType;
use App\Http\Controllers\Controller;
use App\Http\Resources\Public\AssessmentQuestionResource;
use App\Models\Assessment;
use App\Models\GradeLevel;
use App\Services\AssessmentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Public placement funnel: the visitor picks a grade level, takes one single
 * test made of subject blocks (10 random questions per subject), then gets
 * a per-subject result.
 */
class VisitorAssessmentController extends Controller
{
    public function __construct(
        private readonly AssessmentService $assessmentService,
    ) {}

    /**
     * Grade levels offered for the placement test (1AC to 2BAC).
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
     * Build the single placement test for a grade level: every published
     * subject assessment, each with a random 10-question sample.
     */
    public function placement(GradeLevel $gradeLevel): JsonResponse
    {
        $assessments = Assessment::query()
            ->where('assessment_type', AssessmentType::Placement->value)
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

        $blocks = $assessments->map(function (Assessment $assessment) {
            $questions = $assessment->questions()
                ->with('options')
                ->inRandomOrder()
                ->limit(AssessmentService::QUESTIONS_PER_SUBJECT)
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
            ],
        ]);
    }

    /**
     * Evaluate the visitor's answers per subject and return a per-subject result.
     *
     * @param  Request  $request  results: [{assessment_id, answers, question_ids}]
     */
    public function evaluate(Request $request, GradeLevel $gradeLevel): JsonResponse
    {
        $data = $request->validate([
            'results' => 'required|array|min:1',
            'results.*.assessment_id' => 'required|integer|exists:assessments,id',
            'results.*.answers' => 'required|array',
            'results.*.answers.*' => 'integer',
            'results.*.question_ids' => 'sometimes|array',
            'results.*.question_ids.*' => 'integer|distinct',
        ]);

        $results = [];

        foreach ($data['results'] as $result) {
            $assessment = Assessment::query()
                ->where('id', $result['assessment_id'])
                ->where('assessment_type', AssessmentType::Placement->value)
                ->where('grade_level_id', $gradeLevel->id)
                ->where('is_published', true)
                ->with('subject')
                ->first();

            if ($assessment === null) {
                return response()->json([
                    'message' => 'Un des tests soumis est indisponible.',
                ], 422);
            }

            $evaluation = $this->assessmentService->evaluate(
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

        return response()->json(['data' => ['results' => $results]]);
    }
}
