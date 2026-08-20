<?php

namespace App\Services;

use App\Enums\AttemptStatus;
use App\Enums\ResultLevel;
use App\Models\Assessment;
use App\Models\AssessmentAttempt;
use App\Models\AssessmentAttemptAnswer;
use App\Models\AssessmentOption;
use App\Models\StudentProfile;
use Illuminate\Support\Facades\DB;

class AssessmentService
{
    /**
     * Number of questions randomly sampled per subject during a placement test.
     */
    public const QUESTIONS_PER_SUBJECT = 10;

    /**
     * Compute the score of an assessment from a map of question_id => option_id.
     *
     * When $questionIds is provided, only those questions are graded (used when
     * a visitor takes a random subset of the test). Unanswered questions score 0.
     *
     * @param  array<int, int>  $answers
     * @param  array<int>|null  $questionIds
     * @return array{score_points: float, max_points: float, score_percent: float, result_level: ResultLevel, details: array<int, array{question_id: int, is_correct: bool, points_awarded: float}>}
     */
    public function evaluate(Assessment $assessment, array $answers, ?array $questionIds = null): array
    {
        $questions = $assessment->questions()->with('options')->get();

        if ($questionIds !== null) {
            $questions = $questions->whereIn('id', $questionIds)->values();
        }

        $earnedPoints = 0.0;
        $maxPoints = 0.0;
        $details = [];

        foreach ($questions as $question) {
            $maxPoints += (float) $question->points;

            $selectedOptionId = $answers[$question->id] ?? null;
            /** @var AssessmentOption|null $selectedOption */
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
     * Evaluate an assessment and persist a graded attempt for a student.
     *
     * @param  array<int, int>  $answers
     * @param  array<int>|null  $questionIds
     */
    public function recordGradedAttempt(
        Assessment $assessment,
        StudentProfile $student,
        array $answers,
        ?array $questionIds = null,
    ): AssessmentAttempt {
        $result = $this->evaluate($assessment, $answers, $questionIds);

        return DB::transaction(function () use ($assessment, $student, $answers, $result): AssessmentAttempt {
            $attempt = AssessmentAttempt::create([
                'assessment_id' => $assessment->id,
                'student_profile_id' => $student->id,
                'status' => AttemptStatus::Graded->value,
                'started_at' => now(),
                'submitted_at' => now(),
                'graded_at' => now(),
                'score_points' => $result['score_points'],
                'max_points' => $result['max_points'],
                'score_percent' => $result['score_percent'],
                'result_level' => $result['result_level']->value,
            ]);

            foreach ($result['details'] as $detail) {
                AssessmentAttemptAnswer::create([
                    'attempt_id' => $attempt->id,
                    'question_id' => $detail['question_id'],
                    'selected_option_id' => $answers[$detail['question_id']] ?? null,
                    'is_correct' => $detail['is_correct'],
                    'points_awarded' => $detail['points_awarded'],
                    'answered_at' => now(),
                ]);
            }

            return $attempt;
        });
    }
}
