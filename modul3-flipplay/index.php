<?php

require_once __DIR__ . '/src/Media.php';
require_once __DIR__ . '/src/Movie.php';
require_once __DIR__ . '/src/Library.php';
require_once __DIR__ . '/src/User.php';

use FlipPlay\Media;
use FlipPlay\Library;
use FlipPlay\User;

$library = new Library();
$user = new User("Dian");

$library->addMedia(new Media(1, "Anime", "Naruto", "Action"));
$library->addMedia(new Media(2, "Manga", "One Piece", "Adventure"));
$library->addMedia(new Media(3, "Drakor", "Queen of Tears", "Romance"));
$library->addMedia(new Media(4, "Novel", "Laskar Pelangi", "Drama"));

function input(string $message): string
{
    echo $message;
    return trim(fgets(STDIN));
}

while (true) {

    echo "\n================================\n";
    echo "       FLIPPLAY MEDIA SYSTEM\n";
    echo "================================\n";
    echo "1. Tambah Media\n";
    echo "2. Lihat Daftar Media\n";
    echo "3. Cari Media\n";
    echo "4. Detail Media\n";
    echo "5. Lihat Koleksi Pengguna\n";
    echo "6. Tambahkan Media ke Koleksi\n";
    echo "0. Keluar\n";
    echo "================================\n";

    $pilihan = input("Pilih menu: ");

    switch ($pilihan) {

        case "1":

            echo "\nPilih Jenis Media:\n";
            echo "1. Novel\n";
            echo "2. Drakor\n";
            echo "3. Anime\n";
            echo "4. Manga\n";

            $jenis = input("Masukkan pilihan jenis: ");

            $types = [
                "1" => "Novel",
                "2" => "Drakor",
                "3" => "Anime",
                "4" => "Manga"
            ];

            if (!isset($types[$jenis])) {
                echo "\nPilihan jenis tidak valid!\n";
                break;
            }

            $type = $types[$jenis];

            $title = input("Masukkan judul media: ");
            $genre = input("Masukkan genre media: ");

            if ($title === "" || $genre === "") {
                echo "\nJudul dan genre tidak boleh kosong!\n";
                break;
            }

            $id = count($library->getAllMedia()) + 1;

            $library->addMedia(new Media($id, $type, $title, $genre));

            echo "\nMedia berhasil ditambahkan!\n";

            break;

        case "2":

            echo "\n===== DAFTAR MEDIA =====\n";

            $allMedia = $library->getAllMedia();

            if (empty($allMedia)) {
                echo "Belum ada media.\n";
            } else {
                foreach ($allMedia as $media) {
                    echo "\n" . $media->getInfo() . "\n";
                    echo "------------------------\n";
                }
            }

            break;

        case "3":

            $keyword = input("\nMasukkan judul yang dicari: ");

            $result = $library->findByTitle($keyword);

            if ($result !== null) {
                echo "\nMedia ditemukan!\n";
                echo $result->getInfo() . "\n";
            } else {
                echo "\nMedia tidak ditemukan.\n";
            }

            break;

        case "4":

            $id = (int) input("\nMasukkan ID media: ");

            $media = $library->findById($id);

            if ($media !== null) {
                echo "\n===== DETAIL MEDIA =====\n";
                echo $media->getInfo() . "\n";
            } else {
                echo "\nMedia dengan ID tersebut tidak ditemukan.\n";
            }

            break;

        case "5":

            echo "\n===== KOLEKSI " . strtoupper($user->getName()) . " =====\n";

            $collection = $user->getCollection();

            if (empty($collection)) {
                echo "Koleksi masih kosong.\n";
            } else {
                foreach ($collection as $media) {
                    echo "\n" . $media->getInfo() . "\n";
                    echo "------------------------\n";
                }
            }

            break;

        case "6":

            $id = (int) input("\nMasukkan ID media yang ingin ditambahkan: ");

            $media = $library->findById($id);

            if ($media !== null) {
                $user->addToCollection($media);
                echo "\nMedia berhasil ditambahkan ke koleksi!\n";
            } else {
                echo "\nMedia tidak ditemukan.\n";
            }

            break;

        case "0":

            echo "\nTerima kasih sudah menggunakan FlipPlay!\n";
            exit;

        default:

            echo "\nPilihan tidak valid. Silakan coba lagi.\n";

            break;
    }
}