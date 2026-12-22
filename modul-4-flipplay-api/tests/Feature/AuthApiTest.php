<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\CreatorSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_always_creates_a_user_role_and_logout_invalidates_token(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'New User',
            'email' => 'new@example.com',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
            'role' => 'creator',
        ])->assertCreated()
            ->assertJsonPath('user.role', 'user');

        $token = $response->json('access_token');
        $headers = ['Authorization' => 'Bearer '.$token];

        $this->assertDatabaseHas('users', [
            'email' => 'new@example.com',
            'role' => 'user',
        ]);
        $this->getJson('/api/auth/me', $headers)
            ->assertOk()
            ->assertJsonPath('data.email', 'new@example.com');

        $this->postJson('/api/auth/logout', [], $headers)->assertOk();
        $this->getJson('/api/auth/me', $headers)->assertUnauthorized();
    }

    public function test_login_rejects_invalid_password_and_issues_a_token_for_valid_credentials(): void
    {
        $user = User::factory()->create([
            'email' => 'login@example.com',
            'password' => 'secret123',
        ]);

        $this->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => 'incorrect',
        ])->assertUnauthorized();

        $this->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => 'secret123',
        ])->assertOk()
            ->assertJsonPath('user.email', $user->email)
            ->assertJsonPath('token_type', 'bearer');
    }

    public function test_creator_seeder_provisions_a_creator_account(): void
    {
        $this->seed(CreatorSeeder::class);

        $this->assertDatabaseHas('users', [
            'email' => 'creator@example.com',
            'role' => 'creator',
        ]);
    }
}
