<?php

namespace App\Models;

use App\Enums\ParentProfileStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

class ParentProfile extends Model
{
    protected $appends = ['parent_name', 'score_percent', 'email', 'phone', 'student_name', 'attempt_date', 'result_level', 'attempt_id'];

    protected $fillable = [
        'user_id',
        'preferred_contact_channel',
        'consent_at',
        'called_at',
        'call_notes',
        'call_duration_minutes',
        'invited_at',
        'status',
    ];

    protected $casts = [
        'consent_at' => 'datetime',
        'called_at' => 'datetime',
        'invited_at' => 'datetime',
        'status' => ParentProfileStatus::class,
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function students(): HasMany
    {
        return $this->hasMany(StudentProfile::class);
    }

    public function subscriptions(): HasMany
    {
        return $this->hasMany(Subscription::class);
    }

    public function accountInvitations(): HasManyThrough
    {
        return $this->hasManyThrough(AccountInvitation::class, User::class, 'id', 'user_id', 'user_id', 'id');
    }

    public function getParentNameAttribute(): string
    {
        return $this->user ? $this->user->first_name.' '.$this->user->last_name : '';
    }

    public function getScorePercentAttribute(): ?float
    {
        $attempts = $this->students->flatMap->attempts;
        if ($attempts->isEmpty()) {
            return null;
        }

        return round($attempts->avg('score_percent'), 2);
    }

    public function getEmailAttribute(): ?string
    {
        return $this->user?->email;
    }

    public function getPhoneAttribute(): ?string
    {
        return $this->user?->phone;
    }

    public function getStudentNameAttribute(): ?string
    {
        $student = $this->students->first();
        if (! $student) {
            return null;
        }

        return $student->first_name.' '.($student->last_name ?? '');
    }

    public function getAttemptDateAttribute(): ?string
    {
        $attempts = $this->students->flatMap->attempts;
        if ($attempts->isEmpty()) {
            return null;
        }

        // Return the earliest attempt date (first test taken)
        return $attempts->min('submitted_at') ?? $attempts->min('created_at');
    }

    public function getResultLevelAttribute(): ?string
    {
        $attempts = $this->students->flatMap->attempts;
        if ($attempts->isEmpty()) {
            return null;
        }

        // Return the result_level of the first attempt (or average)
        return $attempts->first()->result_level?->value;
    }

    public function getAttemptIdAttribute(): ?int
    {
        $attempts = $this->students->flatMap->attempts;
        if ($attempts->isEmpty()) {
            return null;
        }

        return $attempts->first()->id;
    }
}
