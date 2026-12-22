<?php

namespace Database\Seeders;

use App\Models\User;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Dian Octavian',
            'email' => 'dian@example.com',
        ]);

        User::factory()->create([
            'name' => 'Siti',
            'email' => 'siti@example.com',
        ]);

        $this->call(MediaSeeder::class);
        $this->call(CreatorSeeder::class);
    }
}
