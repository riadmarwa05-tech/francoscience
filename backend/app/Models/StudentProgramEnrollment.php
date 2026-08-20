<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StudentProgramEnrollment extends Model
{
    protected $fillable = [
        'student_profile_id',
        'program_id',
        'subscription_id',
        'status',
        'started_at',
        'completed_at',
        'last_activity_at',
    ];

    protected $casts = [
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
        'last_activity_at' => 'datetime',
    ];

    public function studentProfile()
    {
        return $this->belongsTo(StudentProfile::class);
    }

    public function program()
    {
        return $this->belongsTo(Program::class);
    }

    public function lessonProgress()
    {
        return $this->hasMany(StudentLessonProgress::class, 'enrollment_id');
    }
}
