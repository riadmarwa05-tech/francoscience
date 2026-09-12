<?php

namespace App\Features\PlacementTest\Admin\Controllers;

use App\Enums\AssessmentType;
use App\Features\PlacementTest\Admin\Requests\StorePlacementTestRequest;
use App\Features\PlacementTest\Admin\Requests\UpdatePlacementTestRequest;
use App\Features\PlacementTest\Models\PlacementTest;
use App\Http\Controllers\Controller;
use App\Models\GradeLevel;
use App\Models\Subject;
use Illuminate\Http\JsonResponse;

class PlacementTestController extends Controller
{
    /**
     * List all placement tests (one per grade level + subject).
     */
    public function index(): JsonResponse
    {
        $tests = PlacementTest::query()
            ->with(['gradeLevel', 'subject'])
            ->withCount('questions')
            ->orderBy('grade_level_id')
            ->orderBy('subject_id')
            ->get();

        return response()->json(['data' => $tests]);
    }

    /**
     * Show a full placement test with questions and options.
     */
    public function show(PlacementTest $placementTest): JsonResponse
    {
        return response()->json([
            'data' => $placementTest->load([
                'gradeLevel',
                'subject',
                'questions.options' => fn ($query) => $query->orderBy('display_order'),
            ]),
        ]);
    }

    /**
     * Create (or reuse) the placement test for a grade level + subject.
     */
    public function store(StorePlacementTestRequest $request): JsonResponse
    {
        $data = $request->validated();

        $existing = PlacementTest::query()
            ->where('grade_level_id', $data['grade_level_id'])
            ->where('subject_id', $data['subject_id'])
            ->first();

        if ($existing !== null) {
            return response()->json([
                'test' => $existing->load(['gradeLevel', 'subject']),
                'message' => 'Ce test de positionnement existe déjà.',
            ]);
        }

        $gradeLevel = GradeLevel::findOrFail($data['grade_level_id']);
        $subject = Subject::findOrFail($data['subject_id']);

        $test = PlacementTest::create([
            'grade_level_id' => $gradeLevel->id,
            'subject_id' => $subject->id,
            'assessment_type' => AssessmentType::Placement->value,
            'title_fr' => "Test de positionnement — {$gradeLevel->name_fr} — {$subject->name_fr}",
            'title_ar' => "اختبار تحديد المستوى — {$gradeLevel->name_ar} — {$subject->name_ar}",
            'is_published' => $data['is_published'] ?? true,
        ]);

        return response()->json([
            'test' => $test->load(['gradeLevel', 'subject']),
            'message' => 'Test de positionnement créé avec succès.',
        ], 201);
    }

    public function update(UpdatePlacementTestRequest $request, PlacementTest $placementTest): JsonResponse
    {
        $placementTest->update($request->validated());

        return response()->json([
            'test' => $placementTest->fresh()->load(['gradeLevel', 'subject']),
            'message' => 'Test de positionnement mis à jour avec succès.',
        ]);
    }

    /**
     * Delete a placement test (and its questions/attempts).
     */
    public function destroy(PlacementTest $placementTest): JsonResponse
    {
        $placementTest->delete();

        return response()->json(['message' => 'Test de positionnement supprimé.']);
    }
}
