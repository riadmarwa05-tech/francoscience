<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\AssessmentType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreAssessmentRequest;
use App\Http\Requests\Admin\StoreQuestionRequest;
use App\Http\Requests\Admin\UpdateQuestionRequest;
use App\Models\Assessment;
use App\Models\AssessmentQuestion;
use App\Models\GradeLevel;
use App\Models\Subject;
use App\Services\AssessmentQuestionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Placement test authoring: the admin picks a grade level and a subject,
 * then writes as many questions as needed (QCM or true/false).
 */
class AssessmentController extends Controller
{
    public function __construct(
        private readonly AssessmentQuestionService $questionService,
    ) {}

    /**
     * List placement assessments (one per grade level + subject).
     */
    public function index(): JsonResponse
    {
        $assessments = Assessment::query()
            ->where('assessment_type', AssessmentType::Placement->value)
            ->with(['gradeLevel', 'subject'])
            ->withCount('questions')
            ->orderBy('grade_level_id')
            ->orderBy('subject_id')
            ->get();

        return response()->json(['data' => $assessments]);
    }

    /**
     * Show a full placement assessment with questions and options.
     */
    public function show(Assessment $assessment): JsonResponse
    {
        abort_if($assessment->assessment_type !== AssessmentType::Placement, 404);

        return response()->json([
            'data' => $assessment->load([
                'gradeLevel',
                'subject',
                'questions.options' => fn ($query) => $query->orderBy('display_order'),
            ]),
        ]);
    }

    /**
     * Create (or reuse) the placement assessment for a grade level + subject.
     */
    public function store(StoreAssessmentRequest $request): JsonResponse
    {
        $data = $request->validated();

        $existing = Assessment::query()
            ->where('assessment_type', AssessmentType::Placement->value)
            ->where('grade_level_id', $data['grade_level_id'])
            ->where('subject_id', $data['subject_id'])
            ->first();

        if ($existing !== null) {
            return response()->json([
                'assessment' => $existing->load(['gradeLevel', 'subject']),
                'message' => 'Ce test de positionnement existe déjà.',
            ]);
        }

        $gradeLevel = GradeLevel::findOrFail($data['grade_level_id']);
        $subject = Subject::findOrFail($data['subject_id']);

        $assessment = Assessment::create([
            'grade_level_id' => $gradeLevel->id,
            'subject_id' => $subject->id,
            'assessment_type' => AssessmentType::Placement->value,
            'title_fr' => "Test de positionnement — {$gradeLevel->name_fr} — {$subject->name_fr}",
            'title_ar' => "اختبار تحديد المستوى — {$gradeLevel->name_ar} — {$subject->name_ar}",
            'is_published' => $data['is_published'] ?? true,
        ]);

        return response()->json([
            'assessment' => $assessment->load(['gradeLevel', 'subject']),
            'message' => 'Test de positionnement créé avec succès.',
        ], 201);
    }

    /**
     * Add a single question (QCM with options, or true/false) to an assessment.
     */
    public function storeQuestion(StoreQuestionRequest $request, Assessment $assessment): JsonResponse
    {
        abort_if($assessment->assessment_type !== AssessmentType::Placement, 404);

        try {
            $question = DB::transaction(
                fn () => $this->questionService->create($assessment, $request->validated()),
            );
        } catch (\Throwable $e) {
            Log::error('Impossible de créer la question', ['assessment' => $assessment->id, 'error' => $e->getMessage()]);

            return response()->json(['message' => 'Une erreur est survenue lors de la création de la question.'], 500);
        }

        return response()->json([
            'message' => 'Question ajoutée avec succès.',
            'question' => $question,
        ], 201);
    }

    /**
     * Update an existing placement question.
     */
    public function updateQuestion(UpdateQuestionRequest $request, Assessment $assessment, AssessmentQuestion $question): JsonResponse
    {
        abort_if($assessment->assessment_type !== AssessmentType::Placement, 404);

        try {
            $updated = DB::transaction(
                fn () => $this->questionService->update($question, $request->validated()),
            );
        } catch (\Throwable $e) {
            Log::error('Impossible de mettre à jour la question', ['question' => $question->id, 'error' => $e->getMessage()]);

            return response()->json(['message' => 'Une erreur est survenue lors de la mise à jour de la question.'], 500);
        }

        return response()->json([
            'message' => 'Question mise à jour.',
            'question' => $updated,
        ]);
    }

    /**
     * Delete a question and its options.
     */
    public function destroyQuestion(AssessmentQuestion $question): JsonResponse
    {
        $question->delete();

        return response()->json(['message' => 'Question supprimée.']);
    }

    /**
     * Delete a placement assessment (and its questions/attempts).
     */
    public function destroy(Assessment $assessment): JsonResponse
    {
        abort_if($assessment->assessment_type !== AssessmentType::Placement, 404);
        $assessment->delete();

        return response()->json(['message' => 'Test de positionnement supprimé.']);
    }
}
