# FlipPlay REST API

REST API FlipPlay, dibuat dengan Laravel 12. API mengelola media FlipPlay, koleksi media pengguna, autentikasi JWT, dan Creator Studio.

## Persyaratan

- PHP 8.2 atau lebih baru dengan ekstensi PDO SQLite (atau konfigurasi database lain di `.env`)
- Composer

## Menjalankan aplikasi

```bash
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan jwt:secret
php artisan storage:link
php artisan serve
```

Jika file `.env` sudah tersedia, lewati perintah `copy`. Konfigurasi bawaan memakai SQLite. Seeder menyediakan pengguna `dian@example.com` dan `siti@example.com`, akun creator `creator@example.com` (password demo: `password`), serta empat contoh media. Jalankan `php artisan migrate:fresh --seed` untuk mengulang database demo. Ganti password demo sebelum aplikasi digunakan di luar lingkungan lokal.

## Autentikasi dan Creator Studio

Semua endpoint menerima dan mengembalikan JSON. Register dan login mengeluarkan JWT pada properti `access_token`. Kirim token pada endpoint terlindungi menggunakan header `Authorization: Bearer <access_token>`.

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| POST | `/api/auth/register` | Membuat akun ber-role `user` dan mengeluarkan token |
| POST | `/api/auth/login` | Login dan mengeluarkan token |
| GET | `/api/auth/me` | Melihat akun yang sedang login |
| POST | `/api/auth/logout` | Logout dan membuat token tidak berlaku lagi |
| GET | `/api/media` | Daftar media, menerima filter opsional `search` dan `type` |
| GET | `/api/media/{media}` | Detail media beserta pengguna yang menyimpannya |
| POST | `/api/media` | Creator: membuat media |
| PATCH/PUT | `/api/media/{media}` | Creator: memperbarui media |
| DELETE | `/api/media/{media}` | Creator: menghapus media |
| POST | `/api/media/{media}/cover` | Creator: mengunggah sampul media |
| GET | `/api/users` | Daftar pengguna |
| GET | `/api/users/{user}` | Detail pengguna beserta koleksinya |
| GET | `/api/users/{user}/collection` | Melihat koleksi sendiri (perlu token) |
| POST | `/api/users/{user}/collection/{media}` | Menambahkan media ke koleksi sendiri (perlu token) |
| DELETE | `/api/users/{user}/collection/{media}` | Menghapus media dari koleksi sendiri (perlu token) |

Registrasi tidak menerima role dari input; akun baru selalu menjadi `user`. Operasi Creator Studio memerlukan JWT akun `creator`; akun user akan menerima `403`.

Contoh register:

```json
{
  "name": "Nama Pengguna",
  "email": "user@example.com",
  "password": "rahasia123",
  "password_confirmation": "rahasia123"
}
```

Jenis media yang didukung: `anime`, `drakor`, `manga`, dan `novel`. Contoh body untuk membuat media:

```json
{
  "type": "anime",
  "title": "Frieren",
  "genre": "Fantasy",
  "description": "A journey after the adventure.",
  "cover_url": "https://example.com/frieren.jpg"
}
```

Judul media wajib unik. Input yang tidak valid menghasilkan `422`, media duplikat pada koleksi menghasilkan `409`, dan penghapusan media sukses menghasilkan `204`.

Unggah sampul sebagai `multipart/form-data` dengan field file `cover`. Format yang diterima: JPG/JPEG, PNG, atau WebP, maksimum 10 MB. File disimpan di disk `public` pada folder `covers`; response media berisi `cover_path` dan URL publik `cover_url`. Pastikan `php artisan storage:link` sudah dijalankan.

## Pengujian

```bash
php artisan test
```

Test menggunakan SQLite in-memory dan mencakup autentikasi JWT, pembatasan role, unggah sampul, CRUD media, pencarian/filter, validasi, serta penambahan dan penghapusan relasi koleksi.
