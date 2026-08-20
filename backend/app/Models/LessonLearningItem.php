<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LessonLearningItem extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'lesson_id', 'learning_item_id', 'display_order', 'is_required',
    ];

    protected $casts = [
        'is_required' => 'boolean',
    ];
}
