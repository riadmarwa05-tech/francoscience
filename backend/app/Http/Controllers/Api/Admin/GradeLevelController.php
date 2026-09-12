<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreGradeLevelRequest;
use App\Models\GradeLevel;
use Illuminate\Http\JsonResponse;

class GradeLevelController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(GradeLevel::orderBy('sort_order')->get());
    }

    public function store(StoreGradeLevelRequest $request): JsonResponse
    {
        $level = GradeLevel::create($request->validated());

        return response()->json($level, 201);
    }

    public function destroy(GradeLevel $gradeLevel): JsonResponse
    {
        $gradeLevel->delete();

        return response()->json(['message' => 'Niveau supprimé.']);
    }
}
