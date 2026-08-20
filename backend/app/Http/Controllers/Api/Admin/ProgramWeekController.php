<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreWeekRequest;
use App\Http\Requests\Admin\UpdateWeekRequest;
use App\Models\Program;
use App\Services\ProgramStructureService;
use Illuminate\Http\JsonResponse;

class ProgramWeekController extends Controller
{
    public function __construct(
        private readonly ProgramStructureService $structure,
    ) {}

    public function store(StoreWeekRequest $request, Program $program): JsonResponse
    {
        $week = $program->weeks()->create($request->validated());

        return response()->json($week->load('lessons'), 201);
    }

    public function update(UpdateWeekRequest $request, int $programId, int $weekId): JsonResponse
    {
        $week = $this->structure->week($programId, $weekId);
        $week->update($request->validated());

        return response()->json($week);
    }

    public function destroy(int $programId, int $weekId): JsonResponse
    {
        $this->structure->week($programId, $weekId)->delete();

        return response()->json(['message' => 'Semaine supprimée']);
    }
}
