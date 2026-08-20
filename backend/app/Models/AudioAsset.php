<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class AudioAsset extends Model
{
    protected $fillable = [
        'storage_disk', 'storage_path', 'mime_type', 'duration_ms',
        'file_size_bytes', 'checksum_sha256', 'status', 'created_by_user_id',
    ];

    protected $appends = ['url'];

    public function getUrlAttribute(): ?string
    {
        if (empty($this->storage_path)) {
            return null;
        }

        return Storage::disk($this->storage_disk)->url($this->storage_path);
    }
}
