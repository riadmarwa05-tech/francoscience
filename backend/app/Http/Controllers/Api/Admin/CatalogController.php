<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\GradeLevel;
use App\Models\Program;
use App\Models\Subject;
use Illuminate\Http\JsonResponse;

class CatalogController extends Controller
{
    /**
     * Retourne le catalogue complet (niveaux, matières, programmes) en une seule requête.
     */
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => [
                'grade_levels' => GradeLevel::orderBy('sort_order')->get(),
                'subjects' => Subject::orderBy('sort_order')->get(),
                'programs' => Program::with(['gradeLevel', 'subject'])
                    ->withCount('weeks')
                    ->orderBy('created_at', 'desc')
                    ->get(),
            ],
        ]);
    }
}
