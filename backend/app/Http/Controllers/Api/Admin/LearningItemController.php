<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreLearningItemRequest;
use App\Http\Requests\Admin\UpdateLearningItemRequest;
use App\Models\LearningItem;
use App\Services\ProgramStructureService;
use Illuminate\Http\JsonResponse;

class LearningItemController extends Controller
{
    public function __construct(
        private readonly ProgramStructureService $structure,
    ) {}

    public function store(StoreLearningItemRequest $request, int $programId, int $weekId, int $lessonId): JsonResponse
    {
        $lesson = $this->structure->lesson($programId, $weekId, $lessonId);
        $data = $request->validated();

        $learningItem = LearningItem::create([
            ...$data,
            'status' => 'draft',
            'created_by_user_id' => $request->user()->id,
        ]);

        $lesson->learningItems()->attach($learningItem->id, [
            'display_order' => $data['display_order'] ?? $lesson->learningItems()->count() + 1,
            'is_required' => true,
        ]);

        return response()->json($learningItem->load('audio'), 201);
    }

    public function update(UpdateLearningItemRequest $request, int $programId, int $weekId, int $lessonId, int $itemId): JsonResponse
    {
        $lesson = $this->structure->lesson($programId, $weekId, $lessonId);
        $item = $lesson->learningItems()->findOrFail($itemId);
        $item->update($request->validated());

        return response()->json($item->load('audio'));
    }

    public function destroy(int $programId, int $weekId, int $lessonId, int $itemId): JsonResponse
    {
        $lesson = $this->structure->lesson($programId, $weekId, $lessonId);
        $item = $lesson->learningItems()->findOrFail($itemId);

        $lesson->learningItems()->detach($item->id);
        $item->delete();

        return response()->json(['message' => 'Élément supprimé']);
    }
}
