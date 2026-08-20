<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class LearningItem extends Model
{
    protected $fillable = [
        'public_id', 'item_type', 'french_text', 'arabic_translation',
        'arabic_explanation', 'example_sentence_fr', 'example_sentence_ar',
        'exercise_context_fr', 'exercise_context_ar', 'audio_asset_id',
        'status', 'created_by_user_id',
    ];

    protected static function boot()
    {
        parent::boot();
        static::creating(function ($model) {
            if (empty($model->public_id)) {
                $model->public_id = (string) Str::uuid();
            }
        });
    }

    public function audio()
    {
        return $this->belongsTo(AudioAsset::class, 'audio_asset_id');
    }

    public function lessons()
    {
        return $this->belongsToMany(Lesson::class, 'lesson_learning_items')
            ->withPivot(['display_order', 'is_required']);
    }
}
