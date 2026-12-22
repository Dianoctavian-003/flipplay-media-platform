<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Media extends Model
{
    public const TYPES = ['anime', 'drakor', 'manga', 'novel'];

    protected $fillable = [
        'type',
        'title',
        'genre',
        'description',
        'cover_url',
        'cover_path',
    ];

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)->withTimestamps();
    }
}
