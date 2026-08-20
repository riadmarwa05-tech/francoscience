<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\StudentProgramEnrollment;
use Illuminate\Http\JsonResponse;

class EnrollmentController extends Controller
{
    /**
     * Déroulement: enrolled students and their progress through the program
     * (lessons completed vs total), so tutors can follow each learner.
     */
    public function index(): JsonResponse
    {
        $enrollments = StudentProgramEnrollment::query()
            ->with([
                'studentProfile.parentProfile.user',
                'program.gradeLevel',
                'program.subject',
                'program.weeks.lessons',
            ])
            ->withCount([
                'lessonProgress as lessons_completed' => fn ($q) => $q->where('status', 'completed'),
            ])
            ->latest('started_at')
            ->paginate(50);

        $rows = collect($enrollments->items())->map(function (StudentProgramEnrollment $enrollment): array {
            $student = $enrollment->studentProfile;
            $parent = $student?->parentProfile?->user;
            $program = $enrollment->program;
            $lessonsTotal = $program?->weeks->sum(fn ($week) => $week->lessons->count()) ?? 0;

            return [
                'id' => $enrollment->id,
                'status' => $enrollment->status,
                'started_at' => $enrollment->started_at?->format('Y-m-d'),
                'student_name' => $student !== null
                    ? trim($student->first_name.' '.($student->last_name ?? ''))
                    : null,
                'parent_name' => $parent !== null
                    ? trim($parent->first_name.' '.($parent->last_name ?? ''))
                    : null,
                'parent_phone' => $parent?->phone,
                'parent_email' => $parent?->email,
                'program_name' => $program?->name_fr,
                'grade_level' => $program?->gradeLevel?->name_fr,
                'subject' => $program?->subject?->name_fr,
                'lessons_total' => $lessonsTotal,
                'lessons_completed' => (int) $enrollment->lessons_completed,
            ];
        });

        return response()->json([
            'data' => $rows,
            'meta' => [
                'total' => $enrollments->total(),
                'per_page' => $enrollments->perPage(),
                'current_page' => $enrollments->currentPage(),
                'last_page' => $enrollments->lastPage(),
            ],
        ]);
    }
}
