<?php

namespace App\Services;

use App\Models\Lesson;
use App\Models\ProgramWeek;

/**
 * Resolves nodes inside the Program > Week > Lesson hierarchy while
 * guaranteeing that every node actually belongs to its parent.
 */
class ProgramStructureService
{
    public function lesson(int $programId, int $weekId, int $lessonId): Lesson
    {
        $week = $this->week($programId, $weekId);

        return Lesson::where('program_week_id', $week->id)->findOrFail($lessonId);
    }

    public function week(int $programId, int $weekId): ProgramWeek
    {
        return ProgramWeek::where('program_id', $programId)->findOrFail($weekId);
    }
}
