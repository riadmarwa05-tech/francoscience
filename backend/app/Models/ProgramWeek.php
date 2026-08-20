<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProgramWeek extends Model
{
    protected $fillable = [
        'program_id', 'week_number', 'title_ar', 'title_fr',
        'learning_objectives_ar', 'learning_objectives_fr', 'status',
    ];

    public function program()
    {
        return $this->belongsTo(Program::class);
    }

    public function lessons(): HasMany
    {
        return $this->hasMany(Lesson::class)->orderBy('lesson_number');
    }
}
