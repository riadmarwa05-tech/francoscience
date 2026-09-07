<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\AssessmentType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreLessonQuizQuestionRequest;
use App\Http\Requests\Admin\StoreQuizRequest;
use App\Http\Requests\Admin\UpdateLessonQuizQuestionRequest;
use App\Http\Requests\Admin\UpdateQuizRequest;
use App\Models\Assessment;
use App\Models\AssessmentQuestion;
use App\Models\Lesson;
use App\Services\AssessmentQuestionService;
use App\Services\ProgramStructureService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

/**
 * Lesson quizzes are stored as assessments of type lesson_quiz (same tables
 * as the placement tests), so the whole assessment engine is reused.
 */
class LessonQuizController extends Controller
{
    public function __construct(
        private readonly ProgramStructureService $structure,
        private readonly AssessmentQuestionService $questionService,
    ) {}

    public function store(StoreQuizRequest $request, int $programId, int $weekId, int $lessonId): JsonResponse
    {
        $lesson = $this->structure->lesson($programId, $weekId, $lessonId);
        $program = $this->structure->week($programId, $weekId)->program;
        $data = $request->validated();

        $quiz = Assessment::create([
            'program_id' => $program->id,
            'grade_level_id' => $program->grade_level_id,
            'subject_id' => $program->subject_id,
            'lesson_id' => $lesson->id,
            'assessment_type' => AssessmentType::LessonQuiz->value,
            'title_fr' => $data['title_fr'],
            'title_ar' => $data['title_ar'] ?? '',
            'is_published' => ($data['status'] ?? 'draft') === 'published',
        ]);

        return response()->json($quiz->load('questions'), 201);
    }

    public function update(UpdateQuizRequest $request, int $programId, int $weekId, int $lessonId, int $quizId): JsonResponse
    {
        $lesson = $this->structure->lesson($programId, $weekId, $lessonId);
        $quiz = $this->quizFor($lesson, $quizId);
        $data = $request->validated();

        $quiz->update([
            'title_fr' => $data['title_fr'] ?? $quiz->title_fr,
            'title_ar' => $data['title_ar'] ?? $quiz->title_ar,
            'is_published' => isset($data['status'])
                ? $data['status'] === 'published'
                : $quiz->is_published,
        ]);

        return response()->json($quiz->load('questions'));
    }

    public function destroy(int $programId, int $weekId, int $lessonId, int $quizId): JsonResponse
    {
        $lesson = $this->structure->lesson($programId, $weekId, $lessonId);
        $this->quizFor($lesson, $quizId)->delete();

        return response()->json(['message' => 'Quiz supprimé']);
    }

    public function storeQuestion(StoreLessonQuizQuestionRequest $request, int $quizId): JsonResponse
    {
        $quiz = $this->quizFor(null, $quizId);

        try {
            $question = DB::transaction(
                fn () => $this->questionService->create($quiz, $request->validated()),
            );
        } catch (\Throwable $e) {
            report($e);

            return response()->json(['message' => 'Une erreur est survenue lors de la création de la question.'], 500);
        }

        return response()->json($question->load('options'), 201);
    }

    public function updateQuestion(UpdateLessonQuizQuestionRequest $request, int $quizId, int $questionId): JsonResponse
    {
        $quiz = $this->quizFor(null, $quizId);
        $question = AssessmentQuestion::where('assessment_id', $quiz->id)->findOrFail($questionId);

        try {
            $updated = DB::transaction(
                fn () => $this->questionService->update($question, $request->validated()),
            );
        } catch (\Throwable $e) {
            report($e);

            return response()->json(['message' => 'Une erreur est survenue lors de la mise à jour de la question.'], 500);
        }

        return response()->json($updated->load('options'));
    }

    public function destroyQuestion(int $quizId, int $questionId): JsonResponse
    {
        $quiz = $this->quizFor(null, $quizId);
        $quiz->questions()->findOrFail($questionId)->delete();

        return response()->json(['message' => 'Question supprimée']);
    }

    private function quizFor(?Lesson $lesson, int $quizId): Assessment
    {
        $query = Assessment::where('assessment_type', AssessmentType::LessonQuiz->value);

        if ($lesson !== null) {
            $query->where('lesson_id', $lesson->id);
        }

        return $query->findOrFail($quizId);
    }
}
