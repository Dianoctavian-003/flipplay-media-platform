<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\Media;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserCollectionController extends Controller
{
    public function index(Request $request, User $user): UserResource
    {
        abort_unless($request->user()->is($user), 403);

        return UserResource::make($user->load('media'));
    }

    public function store(Request $request, User $user, Media $media): JsonResponse
    {
        abort_unless($request->user()->is($user), 403);

        if ($user->media()->whereKey($media->getKey())->exists()) {
            return response()->json([
                'message' => 'Media sudah ada di koleksi pengguna.',
            ], 409);
        }

        $user->media()->attach($media);

        return UserResource::make($user->load('media'))
            ->response()
            ->setStatusCode(201);
    }

    public function destroy(Request $request, User $user, Media $media): JsonResponse
    {
        abort_unless($request->user()->is($user), 403);

        if ($user->media()->detach($media) === 0) {
            return response()->json([
                'message' => 'Media tidak ditemukan di koleksi pengguna.',
            ], 404);
        }

        return response()->json([
            'message' => 'Media berhasil dihapus dari koleksi pengguna.',
        ]);
    }
}
