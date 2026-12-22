<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\MediaCoverController;
use App\Http\Controllers\Api\UserCollectionController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'name' => 'FlipPlay API',
        'version' => '1.0.0',
        'endpoints' => [
            'media' => '/api/media',
            'auth' => '/api/auth',
        ],
    ]);
});

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);

    Route::middleware('auth:api')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
    });
});

Route::get('media', [MediaController::class, 'index']);
Route::get('media/{media}', [MediaController::class, 'show']);

Route::middleware(['auth:api', 'role:creator'])->group(function () {
    Route::post('media', [MediaController::class, 'store']);
    Route::match(['put', 'patch'], 'media/{media}', [MediaController::class, 'update']);
    Route::delete('media/{media}', [MediaController::class, 'destroy']);
    Route::post('media/{media}/cover', [MediaCoverController::class, 'store']);
});

Route::middleware('auth:api')->group(function () {
    Route::get('users/{user}/collection', [UserCollectionController::class, 'index']);
    Route::post('users/{user}/collection/{media}', [UserCollectionController::class, 'store']);
    Route::delete('users/{user}/collection/{media}', [UserCollectionController::class, 'destroy']);
});
