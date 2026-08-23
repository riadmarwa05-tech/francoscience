<?php

namespace App\Features\PlacementTest\Admin\Controllers;

use App\Features\PlacementTest\Admin\Requests\StorePlacementQuestionRequest;
use App\Features\PlacementTest\Admin\Requests\UpdatePlacementQuestionRequest;
use App\Features\PlacementTest\Models\PlacementQuestion;
use App\Features\PlacementTest\Models\PlacementTest;
use App\Features\PlacementTest\Services\PlacementQuestionService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class PlacementQuestionController extends Controller
{
    public function __construct(
        private readonly PlacementQuestionService $questionService,
    ) {}

    /**
     * Add a single question (QCM with options, or true/false) to a placement test.
     */
    public function store(StorePlacementQuestionRequest $request, PlacementTest $placementTest): JsonResponse
    {
        try {
            $question = DB::transaction(
                fn () => $this->questionService->create($placementTest, $request->validated()),
            );
        } catch (\Throwable $e) {
            Log::error('Impossible de créer la question', [
                'test' => $placementTest->id,
                'error' => $e->getMessage(),
            ]);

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
    public function update(UpdatePlacementQuestionRequest $request, PlacementTest $placementTest, PlacementQuestion $question): JsonResponse
    {
        $question = $placementTest->questions()->findOrFail($question->id);

        try {
            $updated = DB::transaction(
                fn () => $this->questionService->update($question, $request->validated()),
            );
        } catch (\Throwable $e) {
            Log::error('Impossible de mettre à jour la question', [
                'question' => $question->id,
                'error' => $e->getMessage(),
            ]);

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
    public function destroy(PlacementTest $placementTest, PlacementQuestion $question): JsonResponse
    {
        $question = $placementTest->questions()->findOrFail($question->id);
        $question->delete();

        return response()->json(['message' => 'Question supprimée.']);
    }
}
