<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AccountInvitation extends Model
{
    protected $fillable = [
        'user_id',
        'created_by_user_id',
        'delivery_channel',
        'destination',
        'token_hash',
        'token_lookup_hash',
        'status',
        'sent_at',
        'accepted_at',
        'expires_at',
        'subject',
        'body',
        'template_name',
    ];

    protected $casts = [
        'sent_at' => 'datetime',
        'accepted_at' => 'datetime',
        'expires_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by_user_id');
    }
}
