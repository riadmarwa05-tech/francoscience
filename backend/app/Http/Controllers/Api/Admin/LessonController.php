<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreLessonRequest;
use App\Http\Requests\Admin\UpdateLessonRequest;
use App\Services\ProgramStructureService;
use Illuminate\Http\JsonResponse;

class LessonController extends Controller
{
    public function __construct(
        private readonly ProgramStructureService $structure,
    ) {}

    public function store(StoreLessonRequest $request, int $programId, int $weekId): JsonResponse
    {
        $week = $this->structure->week($programId, $weekId);
        $lesson = $week->lessons()->create($request->validated());

        return response()->json($lesson->load('learningItems', 'assessments'), 201);
    }

    public function update(UpdateLessonRequest $request, int $programId, int $weekId, int $lessonId): JsonResponse
    {
        $lesson = $this->structure->lesson($programId, $weekId, $lessonId);
        $lesson->update($request->validated());

        return response()->json($lesson->fresh()->load('learningItems', 'assessments'));
    }

    public function destroy(int $programId, int $weekId, int $lessonId): JsonResponse
    {
        $this->structure->lesson($programId, $weekId, $lessonId)->delete();

        return response()->json(['message' => 'Leçon supprimée']);
    }
}
