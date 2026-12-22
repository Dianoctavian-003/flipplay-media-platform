# FlipPlay

FlipPlay is a static JavaScript frontend connected to the Laravel REST API in
[`modul-4-flipplay-api`](./modul-4-flipplay-api). It displays the API media catalog,
supports account registration and JWT login, and provides a role-guarded Creator
Studio for creating and editing media, uploading or replacing covers, and deleting media.

## Requirements

- PHP 8.2+ and Composer
- Node.js and npm (only needed to rebuild Tailwind CSS)
- A browser and VS Code Live Server, or another static web server

## Run locally

1. In `modul-4-flipplay-api`, install dependencies and prepare Laravel:

   ```powershell
   composer install
   if (-not (Test-Path .env)) { Copy-Item .env.example .env }
   php artisan key:generate
   php artisan jwt:secret
   php artisan migrate --seed
   php artisan storage:link
   php artisan serve
   ```

   The API will be available at `http://127.0.0.1:8000/api`.
2. Open `src/index.html` with Live Server. The default frontend API address is
   configured in [`src/config.js`](./src/config.js). Change `API_BASE_URL` there
   when using another local or production API.
3. If using another frontend origin, add it to `CORS_ALLOWED_ORIGINS` in the
   backend `.env` as a comma-separated origin list, then run
   `php artisan config:clear` in the backend folder. For production, set this
   variable to the exact deployed frontend origin(s).

Keep an existing `.env` instead of overwriting it. The current local
configuration points to MySQL, which must be running; alternatively, use
`DB_CONNECTION=sqlite` and `DB_DATABASE=database/database.sqlite` for the
included SQLite database, then run `php artisan config:clear`.

This frontend is plain JavaScript and does not use a build-time environment
loader. [`src/.env.example`](./src/.env.example) documents the equivalent API
base URL setting for deployment/build tooling; for this static setup, edit
`src/config.js`.

## Demo accounts

The active Laragon database currently has these demo accounts:

| Role | Email | Password |
| --- | --- | --- |
| User | `dianbaru@example.com` | The password used when registering |
| Creator | `creator@example.com` | `password` |

The user account password is stored as a hash and cannot be recovered from the
database. For a fresh database, running `php artisan migrate --seed` provisions
the seeded user `dian@example.com` with password `password`.

These are local demo credentials only. Do not reuse them in production.
Registration creates a `user` role; it cannot grant creator access. The creator
account is provisioned by `CreatorSeeder`.

## Main pages

- `src/index.html`: homepage and API-backed media catalog; Explore category links open the catalog with that category filtered.
- `src/login.html`: registration and login.
- `src/creator-studio.html`: creator-only content management, including editing metadata, replacing covers, and deleting existing media.
- `src/vibegrid.html`: the existing AniList discovery page.

## API and Postman

See [`API.md`](./API.md) for methods, routes, authentication, roles, and payload
notes. Import [`docs/FlipPlay.postman_collection.json`](./docs/FlipPlay.postman_collection.json)
and [`docs/FlipPlay.postman_environment.json`](./docs/FlipPlay.postman_environment.json)
into Postman to exercise the API. Log in with a creator account before calling
creator-only endpoints; the collection stores the returned JWT as
`access_token`.

## Tests

Run the backend feature tests from `modul-4-flipplay-api`:

```powershell
php artisan test
```
