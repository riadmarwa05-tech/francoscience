<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AudioAsset extends Model
{
    protected $fillable = [
        'storage_disk',
        'storage_path',
        'mime_type',
        'duration_ms',
        'file_size_bytes',
        'checksum_sha256',
        'status',
        'created_by_user_id',
    ];

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by_user_id');
    }
}
