<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        $creator = User::updateOrCreate(
            ['email' => 'creator@example.com'],
            [
                'name' => 'FlipPlay Creator',
                'password' => Hash::make('password'),
            ],
        );

        $creator->forceFill(['role' => 'creator'])->save();
    }
}
