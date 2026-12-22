<?php
namespace FlipPlay;

class Movie extends Media
{
    public function __construct(int $id, string $type, string $title, string $genre)
    {
        parent::__construct($id, $type, $title, $genre);
    }
}