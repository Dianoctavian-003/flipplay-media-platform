<?php

namespace Database\Seeders;

use App\Models\Media;
use Illuminate\Database\Seeder;

class MediaSeeder extends Seeder
{
    
    public function run(): void
    {
        $media = [
            ['type' => 'anime', 'title' => 'Naruto', 'genre' => 'Action'],
            ['type' => 'manga', 'title' => 'One Piece', 'genre' => 'Adventure'],
            ['type' => 'drakor', 'title' => 'Queen of Tears', 'genre' => 'Romance'],
            ['type' => 'novel', 'title' => 'Laskar Pelangi', 'genre' => 'Drama'],
        ];

        foreach ($media as $item) {
            Media::updateOrCreate(
                ['title' => $item['title']],
                $item,
            );
        }
    }
}
