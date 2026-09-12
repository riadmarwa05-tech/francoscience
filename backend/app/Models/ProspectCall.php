<?php

namespace App\Models;

use App\Enums\ProspectCallOutcome;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProspectCall extends Model
{
    protected $fillable = [
        'parent_profile_id',
        'admin_user_id',
        'direction',
        'started_at',
        'ended_at',
        'duration_seconds',
        'outcome',
        'notes',
        'next_call_at',
    ];

    protected $casts = [
        'started_at' => 'datetime',
        'ended_at' => 'datetime',
        'next_call_at' => 'datetime',
        'duration_seconds' => 'integer',
        'outcome' => ProspectCallOutcome::class,
    ];

    public function parentProfile(): BelongsTo
    {
        return $this->belongsTo(ParentProfile::class);
    }

    public function admin(): BelongsTo
    {
        return $this->belongsTo(User::class, 'admin_user_id');
    }
}
