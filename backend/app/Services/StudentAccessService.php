<?php

namespace App\Services;

use App\Models\ParentProfile;
use Illuminate\Database\Eloquent\Collection;

class StudentAccessService
{
    /**
     * Récupère les élèves accessibles pour un parent
     */
    public function getAccessibleStudents(ParentProfile $parent): Collection
    {
        return $parent->students()
            ->where('status', 'active')
            ->with(['enrollments.program'])
            ->get();
    }
}
