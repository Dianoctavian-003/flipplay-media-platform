<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class MediaController extends Controller
{
    
    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate([
            'search' => ['sometimes', 'string', 'max:255'],
            'type' => ['sometimes', 'string', 'in:anime,drakor,manga,novel'],
        ]);

        $media = Media::query()
            ->when($request->filled('search'), function ($query) use ($request) {
                $query->where('title', 'like', '%'.$request->string('search').'%');
            })
            ->when($request->filled('type'), function ($query) use ($request) {
                $query->where('type', $request->input('type'));
            })
            ->orderBy('id')
            ->paginate(15);

        return MediaResource::collection($media);
    }

    
    public function store(StoreMediaRequest $request): JsonResponse
    {
        $media = Media::create($request->validated());

        return MediaResource::make($media)
            ->response()
            ->setStatusCode(201);
    }

    
    public function show(Media $media): MediaResource
    {
        return MediaResource::make($media);
    }

    
    public function update(UpdateMediaRequest $request, Media $media): MediaResource
    {
        $media->update($request->validated());

        return MediaResource::make($media);
    }

    
    public function destroy(Media $media): JsonResponse
    {
        $media->delete();

        return response()->json(status: 204);
    }
}
