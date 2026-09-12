<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Lesson extends Model
{
    protected $fillable = [
        'program_week_id',
        'lesson_number',
        'title_ar',
        'title_fr',
        'estimated_minutes',
        'status',
    ];

    public function week(): BelongsTo
    {
        return $this->belongsTo(ProgramWeek::class, 'program_week_id');
    }

    public function learningItems(): BelongsToMany
    {
        return $this->belongsToMany(LearningItem::class, 'lesson_learning_items')
            ->withPivot(['display_order', 'is_required'])
            ->orderByPivot('display_order');
    }

    public function assessments(): HasMany
    {
        return $this->hasMany(Assessment::class);
    }
}
