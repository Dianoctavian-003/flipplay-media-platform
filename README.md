# FlipPlay — Platform Kurasi Anime & Film (Full-Stack Web & REST API)

## 📖 Deskripsi Proyek
FlipPlay adalah platform kurasi konten hiburan yang terdiri dari aplikasi web dan REST API berbasis Laravel. Pengguna dapat menjelajahi katalog, mencari dan memfilter konten, serta menyimpan konten ke koleksi pribadi. Creator dapat mengelola katalog dan mengunggah sampul melalui Creator Studio.

Jenis konten yang tersedia: anime, drakor, manga, dan novel.

## 🛠️ Teknologi yang Digunakan
- **Backend:** PHP 8.2+, Laravel 12, JWT Authentication (`php-open-source-saver/jwt-auth`)
- **Frontend:** HTML, CSS, JavaScript ES Modules, Tailwind CSS
- **Database:** SQLite secara default, dapat disesuaikan lewat konfigurasi Laravel
- **Pengujian:** PHPUnit (lewat Laravel) dan Postman

## ✨ Daftar Fitur & Cara Penggunaan

### 1. Katalog Publik, Pencarian, Filter, & Pagination
Buka halaman katalog untuk menjelajahi konten. API mendukung pencarian judul (`search`), filter jenis konten (`type`), dan pagination 15 item per halaman.

Contoh: `/api/media?search=naruto&type=anime&page=1`

### 2. Detail Konten & Pratinjau Thumbnail
Pilih konten untuk melihat informasinya. Konten tanpa sampul menampilkan placeholder.

### 3. Autentikasi JWT (Registrasi, Login, & Logout)
Daftar atau login lewat halaman **Masuk / Daftar**. API mengembalikan JWT untuk mengakses endpoint terproteksi. Gunakan tombol **Keluar** untuk logout.

### 4. Koleksi Saya
Setelah login, pengguna dapat menyimpan konten ke koleksinya. Setiap pengguna hanya dapat melihat dan mengubah koleksi miliknya sendiri.

### 5. Otorisasi Berbasis Role (RBAC) & Route Guard
- `user`: mengelola koleksi pribadi.
- `creator`: mengakses Creator Studio dan mengelola katalog.

Pendaftaran akun baru selalu menghasilkan role `user`. Role `creator` hanya diberikan oleh administrator/seeder. Akses Creator Studio dibatasi di frontend dan API.

### 6. Creator Studio — CRUD Konten & Upload Thumbnail
Creator dapat menambah, mengubah, dan menghapus konten. Sampul diunggah terpisah dengan `multipart/form-data` pada field `cover` (JPG, PNG, atau WEBP, maksimal 10 MB).

### 7. Loading State, Validasi (422), & Sesi Kedaluwarsa (401)
Aplikasi menampilkan status saat memuat atau menyimpan data, pesan validasi pada kolom terkait, dan meminta pengguna login kembali jika sesi berakhir.

## 🚀 Instalasi, Konfigurasi, & Menjalankan Proyek

### Prasyarat
- PHP 8.2 atau lebih baru, Composer, dan Git
- SQLite
- VS Code dengan ekstensi Live Server
- Node.js dan npm (hanya untuk membangun ulang CSS Tailwind)

### 1. Backend (Laravel API)

```bash
cd modul-4-flipplay-api
composer install
cp .env.example .env    # Command Prompt: copy .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

API berjalan di `http://127.0.0.1:8000` dengan base URL `http://127.0.0.1:8000/api`. Untuk origin frontend yang berbeda, sesuaikan `CORS_ALLOWED_ORIGINS` di `.env`.

### 2. Frontend
1. Buka folder proyek di VS Code.
2. Jalankan Live Server dari `src/index.html`.
3. Buka URL yang diberikan Live Server.

Jika API berjalan di alamat lain, sesuaikan URL di `src/config.js`.

### 3. Automated Tests (Opsional)

```bash
cd modul-4-flipplay-api
php artisan test
```

## 🔐 Akun Demo (Hasil Seeder)
Hanya untuk lingkungan lokal.

| Role | Email | Password |
|------|-------|----------|
| user | dian@example.com | password |
| user | siti@example.com | password |
| creator | creator@example.com | password |

## 📁 Struktur Folder Proyek

```
.
├── modul-4-flipplay-api/   # Backend Laravel (REST API)
└── src/                    # Frontend
    ├── index.html
    └── config.js
```

## 🌐 Dokumentasi Endpoint REST API
Semua endpoint memakai prefix `/api`. Endpoint terlindungi memerlukan header:

```
Authorization: Bearer <token>
```

| Method | Endpoint | Keterangan | Auth |
|--------|----------|------------|------|
| GET | `/api/` | Informasi API dan daftar endpoint | Tidak |
| POST | `/api/auth/register` | Registrasi akun role user | Tidak |
| POST | `/api/auth/login` | Login dan mendapatkan JWT | Tidak |
| GET | `/api/auth/me` | Profil akun yang sedang login | Ya |
| POST | `/api/auth/logout` | Logout dan membatalkan JWT | Ya |
| GET | `/api/media` | Daftar media (`search`, `type`, `page`) | Tidak |
| GET | `/api/media/{media}` | Detail media tanpa identitas pengguna yang menyimpannya | Tidak |
| POST | `/api/media` | Membuat media | Creator |
| PUT/PATCH | `/api/media/{media}` | Mengubah media | Creator |
| DELETE | `/api/media/{media}` | Menghapus media | Creator |
| POST | `/api/media/{media}/cover` | Mengunggah sampul | Creator |
| GET | `/api/users/{user}/collection` | Melihat koleksi sendiri | Pemilik |
| POST | `/api/users/{user}/collection/{media}` | Menambah ke koleksi sendiri | Pemilik |
| DELETE | `/api/users/{user}/collection/{media}` | Menghapus dari koleksi sendiri | Pemilik |

Kesalahan validasi mengembalikan HTTP 422, dan request tanpa autentikasi ke endpoint terlindungi mengembalikan HTTP 401.

Endpoint daftar pengguna (`GET /api/users`) dan profil pengguna publik (`GET /api/users/{user}`) tidak disediakan. Profil akun yang sedang login tersedia melalui `GET /api/auth/me`. Respons katalog dan detail media publik tidak menampilkan identitas pengguna maupun daftar koleksi pengguna; endpoint koleksi hanya dapat diakses oleh pemiliknya.

## 🧪 Pengujian API dengan Postman

1. Jalankan backend.
2. Buka Postman, klik **Import**, lalu pilih file [FlipPlay_API.postman_collection.json](FlipPlay_API.postman_collection.json).
3. Jalankan request **Login** (`POST /api/auth/login`) dengan akun demo.
4. Jika token belum tersimpan otomatis, salin token ke variabel `access_token`.
5. Uji endpoint sesuai role akun.
