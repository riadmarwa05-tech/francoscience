<?php

namespace App\Features\PlacementTest\Services;

use App\Enums\AttemptStatus;
use App\Enums\ResultLevel;
use App\Features\PlacementTest\Models\PlacementAttempt;
use App\Features\PlacementTest\Models\PlacementAttemptAnswer;
use App\Features\PlacementTest\Models\PlacementTest;
use App\Models\StudentProfile;
use Illuminate\Support\Facades\DB;

/**
 * Service for recording placement test attempts (during registration).
 * Separate from LessonQuiz attempt recording.
 */
class PlacementAttemptService
{
    /**
     * Evaluate a placement test and persist a graded attempt for a student.
     *
     * @param  array<int, int>  $answers
     * @param  array<int>|null  $questionIds
     */
    public function recordGradedAttempt(
        PlacementTest $placementTest,
        StudentProfile $student,
        array $answers,
        ?array $questionIds = null,
    ): PlacementAttempt {
        $result = (new PlacementEvaluationService())->evaluate($placementTest, $answers, $questionIds);

        return DB::transaction(function () use ($placementTest, $student, $answers, $result): PlacementAttempt {
            $attempt = PlacementAttempt::create([
                'assessment_id' => $placementTest->id,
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
                PlacementAttemptAnswer::create([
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