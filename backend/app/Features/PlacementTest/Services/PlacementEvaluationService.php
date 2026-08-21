<?php

namespace App\Features\PlacementTest\Services;

use App\Enums\ResultLevel;
use App\Features\PlacementTest\Models\PlacementTest;
use Illuminate\Support\Collection;

/**
 * Service for evaluating placement tests (public visitor flow).
 * Extracted from AssessmentService for clear separation.
 */
class PlacementEvaluationService
{
    public function evaluate(PlacementTest $placementTest, array $answers, ?array $questionIds = null): array
    {
        $questions = $placementTest->questions()->with('options')->get();

        if ($questionIds !== null) {
            $questions = $questions->whereIn('id', $questionIds)->values();
        }

        $earnedPoints = 0.0;
        $maxPoints = 0.0;
        $details = [];

        foreach ($questions as $question) {
            $maxPoints += (float) $question->points;

            $selectedOptionId = $answers[$question->id] ?? null;
            $selectedOption = $question->options->firstWhere('id', $selectedOptionId);

            $isCorrect = $selectedOption !== null && $selectedOption->is_correct;
            $pointsAwarded = $isCorrect ? (float) $question->points : 0.0;

            if ($isCorrect) {
                $earnedPoints += $pointsAwarded;
            }

            $details[] = [
                'question_id' => (int) $question->id,
                'is_correct' => $isCorrect,
                'points_awarded' => $pointsAwarded,
            ];
        }

        $scorePercent = $maxPoints > 0 ? round(($earnedPoints / $maxPoints) * 100, 2) : 0.0;

        return [
            'score_points' => $earnedPoints,
            'max_points' => $maxPoints,
            'score_percent' => $scorePercent,
            'result_level' => ResultLevel::fromPercent($scorePercent),
            'details' => $details,
        ];
    }

    /**
     * Evaluate multiple subject blocks at once.
     *
     * @param  array<int, array{assessment_id: int, answers: array<int, int>, question_ids?: array<int>}>  $blocks
     * @return array<int, array{assessment_id: int, subject: array, score_points: float, max_points: float, score_percent: float, result_level: string}>
     */
    public function evaluateBlocks(array $blocks): array
    {
        return collect($blocks)->map(function (array $block) {
            $assessment = \App\Features\PlacementTest\Models\PlacementTest::findOrFail($block['assessment_id']);
            $evaluation = $this->evaluate($assessment, $block['answers'], $block['question_ids'] ?? null);

            return array_merge(
                ['assessment_id' => $assessment->id],
                $evaluation
            );
        })->values()->toArray();
    }
}