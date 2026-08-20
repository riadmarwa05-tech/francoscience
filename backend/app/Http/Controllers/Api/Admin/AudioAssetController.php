<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AudioAsset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AudioAssetController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'audio' => 'required|file|mimes:mp3,m4a,wav,ogg,aac|max:10240',
        ]);

        $file = $request->file('audio');
        $path = $file->store('audio', 'public');

        $asset = AudioAsset::create([
            'storage_disk' => 'public',
            'storage_path' => $path,
            'mime_type' => $file->getMimeType(),
            'file_size_bytes' => $file->getSize(),
            'checksum_sha256' => hash_file('sha256', $file->getRealPath()),
            'status' => 'active',
            'created_by_user_id' => $request->user()->id,
        ]);

        return response()->json($asset->append('url'), 201);
    }

    public function destroy($id)
    {
        $asset = AudioAsset::findOrFail($id);
        Storage::disk($asset->storage_disk)->delete($asset->storage_path);
        $asset->delete();

        return response()->json(['message' => 'Fichier audio supprimé']);
    }
}
