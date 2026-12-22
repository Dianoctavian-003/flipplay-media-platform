<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MediaCoverController extends Controller
{
    public function store(Request $request, Media $media): MediaResource|JsonResponse
    {
        $validated = $request->validate([
            'cover' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
        ]);

        $path = $validated['cover']->storePublicly('covers', 'public');

        if ($path === false) {
            return response()->json([
                'message' => 'Sampul gagal disimpan.',
            ], 500);
        }

        $media->update([
            'cover_path' => $path,
            'cover_url' => Storage::disk('public')->url($path),
        ]);

        return MediaResource::make($media->refresh());
    }
}
