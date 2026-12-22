<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MediaApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_media_can_be_created_listed_searched_updated_and_deleted(): void
    {
        $headers = $this->creatorHeaders();

        $response = $this->postJson('/api/media', [
            'type' => 'anime',
            'title' => 'Frieren',
            'genre' => 'Fantasy',
            'description' => 'A journey after the adventure.',
        ], $headers);

        $response->assertCreated()
            ->assertJsonPath('data.title', 'Frieren');
        $id = $response->json('data.id');

        $this->getJson('/api/media?search=frie&type=anime')
            ->assertOk()
            ->assertJsonPath('data.0.id', $id);

        $this->getJson("/api/media/{$id}")
            ->assertOk()
            ->assertJsonMissingPath('data.users');

        $this->patchJson("/api/media/{$id}", ['genre' => 'Adventure'], $headers)
            ->assertOk()
            ->assertJsonPath('data.genre', 'Adventure');

        $this->deleteJson("/api/media/{$id}", [], $headers)->assertNoContent();
        $this->getJson("/api/media/{$id}")->assertNotFound();
    }

    public function test_media_validation_rejects_missing_and_duplicate_titles(): void
    {
        $headers = $this->creatorHeaders();

        $this->postJson('/api/media', [
            'type' => 'anime',
            'title' => '',
            'genre' => 'Action',
        ], $headers)->assertUnprocessable()
            ->assertJsonValidationErrors(['title']);

        $this->createMedia('Naruto');

        $this->postJson('/api/media', [
            'type' => 'manga',
            'title' => 'Naruto',
            'genre' => 'Adventure',
        ], $headers)->assertUnprocessable()
            ->assertJsonValidationErrors(['title']);
    }

    public function test_media_writes_require_creator_role(): void
    {
        $payload = [
            'type' => 'anime',
            'title' => 'Frieren',
            'genre' => 'Fantasy',
        ];

        $this->postJson('/api/media', $payload)->assertUnauthorized();

        $user = User::factory()->create();
        $this->postJson('/api/media', $payload, $this->headersFor($user))
            ->assertForbidden();
    }

    public function test_creator_can_upload_a_public_media_cover(): void
    {
        Storage::fake('public');
        $media = $this->createMedia('Frieren');
        $headers = $this->creatorHeaders();

        $response = $this->post('/api/media/'.$media->id.'/cover', [
            'cover' => UploadedFile::fake()->image('cover.png'),
        ], $headers)->assertOk()
            ->assertJsonStructure(['data' => ['cover_path', 'cover_url']]);

        $path = $response->json('data.cover_path');
        Storage::disk('public')->assertExists($path);
        $this->assertSame(Storage::disk('public')->url($path), $response->json('data.cover_url'));
    }

    public function test_cover_upload_rejects_unsupported_and_oversized_files(): void
    {
        Storage::fake('public');
        $media = $this->createMedia('Frieren');
        $headers = $this->creatorHeaders();

        $this->post('/api/media/'.$media->id.'/cover', [
            'cover' => UploadedFile::fake()->create('cover.txt', 10, 'text/plain'),
        ], $headers)->assertUnprocessable()
            ->assertJsonValidationErrors(['cover']);

        $this->post('/api/media/'.$media->id.'/cover', [
            'cover' => UploadedFile::fake()->image('large.png')->size(10241),
        ], $headers)->assertUnprocessable()
            ->assertJsonValidationErrors(['cover']);
    }

    public function test_users_can_attach_and_remove_media_from_their_collection(): void
    {
        $user = User::factory()->create();
        $media = $this->createMedia('One Piece', 'manga', 'Adventure');
        $headers = $this->headersFor($user);

        $this->postJson("/api/users/{$user->id}/collection/{$media->id}", [], $headers)
            ->assertCreated()
            ->assertJsonPath('data.media.0.id', $media->id);

        $this->postJson("/api/users/{$user->id}/collection/{$media->id}", [], $headers)
            ->assertStatus(409);

        $this->getJson("/api/users/{$user->id}/collection", $headers)
            ->assertOk()
            ->assertJsonPath('data.media.0.title', 'One Piece');

        $this->deleteJson("/api/users/{$user->id}/collection/{$media->id}", [], $headers)
            ->assertOk();

        $this->getJson("/api/users/{$user->id}/collection", $headers)
            ->assertOk()
            ->assertJsonPath('data.media', []);

        $this->deleteJson("/api/users/{$user->id}/collection/{$media->id}", [], $headers)
            ->assertNotFound();
    }

    public function test_users_cannot_access_another_users_collection(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();

        $this->getJson(
            "/api/users/{$owner->id}/collection",
            $this->headersFor($otherUser),
        )->assertForbidden();
    }

    public function test_public_media_responses_do_not_expose_users_who_saved_them(): void
    {
        $user = User::factory()->create(['email' => 'private@example.com']);
        $media = $this->createMedia('Your Name', 'anime', 'Romance');
        $user->media()->attach($media);

        $this->getJson('/api/media')
            ->assertOk()
            ->assertJsonMissingPath('data.0.users')
            ->assertJsonMissing(['email' => $user->email]);

        $this->getJson("/api/media/{$media->id}")
            ->assertOk()
            ->assertJsonMissingPath('data.users')
            ->assertJsonMissing(['email' => $user->email]);
    }

    public function test_public_user_directory_endpoints_are_unavailable(): void
    {
        $user = User::factory()->create();

        $this->getJson('/api/users')->assertNotFound();
        $this->getJson("/api/users/{$user->id}")->assertNotFound();
    }

    private function createMedia(
        string $title,
        string $type = 'anime',
        string $genre = 'Action',
    ): Media {
        return Media::create([
            'type' => $type,
            'title' => $title,
            'genre' => $genre,
        ]);
    }

    
    private function creatorHeaders(): array
    {
        $creator = User::factory()->create();
        $creator->forceFill(['role' => 'creator'])->save();

        return $this->headersFor($creator);
    }

    
    private function headersFor(User $user): array
    {
        return [
            'Accept' => 'application/json',
            'Authorization' => 'Bearer '.auth('api')->login($user),
        ];
    }
}
