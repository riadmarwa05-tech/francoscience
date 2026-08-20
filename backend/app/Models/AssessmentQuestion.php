<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AssessmentQuestion extends Model
{
    protected $fillable = [
        'assessment_id',
        'question_type',
        'prompt_fr',
        'prompt_ar',
        'explanation_ar',
        'explanation_fr',
        'points',
        'display_order',
    ];

    public function options()
    {
        return $this->hasMany(AssessmentOption::class, 'question_id')->orderBy('display_order');
    }

    public function assessment()
    {
        return $this->belongsTo(Assessment::class);
    }
}
