<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreSubjectRequest;
use App\Models\Subject;
use Illuminate\Http\JsonResponse;

class SubjectController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Subject::orderBy('sort_order')->get());
    }

    public function store(StoreSubjectRequest $request): JsonResponse
    {
        $data = $request->validated();

        if (isset($data['sort_order'])) {
            $exists = Subject::where('sort_order', $data['sort_order'])->exists();
            if ($exists) {
                $data['sort_order'] = (Subject::max('sort_order') ?? 0) + 1;
            }
        } else {
            $data['sort_order'] = (Subject::max('sort_order') ?? 0) + 1;
        }

        $subject = Subject::create($data);

        return response()->json($subject, 201);
    }

    public function destroy(Subject $subject): JsonResponse
    {
        $subject->delete();

        return response()->json(['message' => 'Matière supprimée.']);
    }
}
