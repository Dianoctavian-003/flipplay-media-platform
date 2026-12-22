<?php
namespace FlipPlay;

class Media
{
    protected int $id;
    protected string $type;
    protected string $title;
    protected string $genre;

    public function __construct(int $id, string $type, string $title, string $genre)
    {
        $this->id = $id;
        $this->type = $type;
        $this->title = $title;
        $this->genre = $genre;
    }

    public function getId(): int
    {
        return $this->id;
    }

    public function getType(): string
    {
        return $this->type;
    }

    public function getTitle(): string
    {
        return $this->title;
    }

    public function getGenre(): string
    {
        return $this->genre;
    }

    public function getInfo(): string
    {
        return "ID: {$this->id}\n"
            . "Jenis: {$this->type}\n"
            . "Judul: {$this->title}\n"
            . "Genre: {$this->genre}";
    }
}