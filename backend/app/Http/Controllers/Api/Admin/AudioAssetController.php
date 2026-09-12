<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AudioAsset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AudioAssetController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'audio' => [
                'required',
                'file',
                'mimes:mp3,wav,m4a,ogg,aac',
                'max:10240',
                function ($attribute, $value, $fail) {
                    $finfo = new \finfo(FILEINFO_MIME_TYPE);
                    $mime = $finfo->file($value->getRealPath());

                    if (! in_array($mime, [
                        'audio/mpeg',
                        'audio/wav',
                        'audio/x-wav',
                        'audio/mp4',
                        'audio/ogg',
                        'audio/aac',
                        'audio/x-m4a',
                    ], true)) {
                        $fail('Le fichier audio est invalide ou corrompu.');
                    }
                },
            ],
        ]);

        $file = $validated['audio'];
        $path = $file->store('audio', 'public');

        $asset = AudioAsset::create([
            'storage_disk' => 'public',
            'storage_path' => $path,
            'mime_type' => $file->getMimeType() ?? 'application/octet-stream',
            'file_size_bytes' => $file->getSize(),
            'status' => 'active',
            'created_by_user_id' => $request->user()->id,
        ]);

        return response()->json([
            'id' => $asset->id,
            'url' => url('/storage/'.$asset->storage_path),
            'mime_type' => $asset->mime_type,
        ], 201);
    }
}
