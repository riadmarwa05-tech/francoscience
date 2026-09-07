<?php

namespace App\Models;

use App\Enums\StudentProfileStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class StudentProfile extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'parent_profile_id',
        'user_id',
        'first_name',
        'last_name',
        'date_of_birth',
        'status',
    ];

    protected $casts = [
        'date_of_birth' => 'date',
        'status' => StudentProfileStatus::class,
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (empty($model->public_id)) {
                $model->public_id = Str::uuid()->toString();
            }
        });
    }

    public function parentProfile(): BelongsTo
    {
        return $this->belongsTo(ParentProfile::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function attempts(): HasMany
    {
        return $this->hasMany(AssessmentAttempt::class);
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(StudentProgramEnrollment::class, 'student_profile_id');
    }

    public function isActive(): bool
    {
        return $this->status === StudentProfileStatus::Active;
    }
}
