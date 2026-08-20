<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreProgramRequest;
use App\Http\Requests\Admin\UpdateProgramRequest;
use App\Models\Program;
use Illuminate\Http\JsonResponse;

class ProgramController extends Controller
{
    public function index(): JsonResponse
    {
        $programs = Program::with(['gradeLevel', 'subject'])
            ->withCount('weeks')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($programs);
    }

    public function store(StoreProgramRequest $request): JsonResponse
    {
        $program = Program::create([
            ...$request->validated(),
            'status' => 'draft',
            'created_by_user_id' => $request->user()->id,
        ]);

        return response()->json($program->load(['gradeLevel', 'subject']), 201);
    }

    public function show(Program $program): JsonResponse
    {
        $program->load([
            'gradeLevel',
            'subject',
            'weeks' => function ($query) {
                $query->with([
                    'lessons' => function ($query) {
                        $query->with([
                            'learningItems.audio',
                            'assessments.questions.options',
                        ]);
                    },
                ]);
            },
        ]);

        return response()->json($program);
    }

    public function update(UpdateProgramRequest $request, Program $program): JsonResponse
    {
        $program->update($request->validated());

        return response()->json($program->load(['gradeLevel', 'subject']));
    }

    public function destroy(Program $program): JsonResponse
    {
        $program->delete();

        return response()->json(['message' => 'Programme supprimé']);
    }
}
