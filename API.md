# FlipPlay API

Base URL (local): `http://127.0.0.1:8000/api`

Protected endpoints require `Authorization: Bearer <access_token>`. Login and
registration responses return `access_token` at the top level and the user role
under `user.role`. Laravel resource responses for media and `/auth/me` use a
`data` property.

| Method | Endpoint | Auth | Role | Description |
| --- | --- | --- | --- | --- |
| POST | `/auth/register` | No | — | Register a user account; role is always `user`; returns a JWT. Required fields: `name`, `email`, `password`, `password_confirmation`. |
| POST | `/auth/login` | No | — | Log in with `email` and `password`; returns `access_token` and `user`. |
| GET | `/auth/me` | Bearer | Any authenticated user | Return the active user profile. |
| POST | `/auth/logout` | Bearer | Any authenticated user | Invalidate the current JWT. |
| GET | `/media` | No | — | List media, 15 per page. Optional query parameters: `search`, `type` (`anime`, `drakor`, `manga`, `novel`). |
| GET | `/media/{media}` | No | — | Show a media item without exposing users who saved it. |
| POST | `/media` | Bearer | Creator | Create a media item. Fields: `type`, `title`, `genre`, optional `description`, optional `cover_url`. Returns HTTP 201. |
| PATCH / PUT | `/media/{media}` | Bearer | Creator | Update media fields. |
| DELETE | `/media/{media}` | Bearer | Creator | Delete media. Returns HTTP 204. |
| POST | `/media/{media}/cover` | Bearer | Creator | Upload an image in multipart field `cover` (JPG, PNG, WEBP; max 10 MB). Returns `data.cover_url`. |
| GET | `/users/{user}/collection` | Bearer | Collection owner | List the authenticated user's saved media. |
| POST | `/users/{user}/collection/{media}` | Bearer | Collection owner | Save media to the user's collection. |
| DELETE | `/users/{user}/collection/{media}` | Bearer | Collection owner | Remove media from the user's collection. |

Validation errors return HTTP 422 with an `errors` object keyed by field.
Unauthenticated requests return 401; authenticated requests with insufficient
role/ownership return 403. The cover upload is a separate request after media
creation, so a failed cover upload does not undo the created media item.
User directory and public profile endpoints are not exposed. Use `/auth/me` for
the authenticated user's profile; public media responses do not include user
identity or collection membership.
