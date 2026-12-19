# Admin API Documentation

This document describes the Admin APIs available in the MovieHub backend.

## Base URL

```text
http://localhost:3000/api/admin
```

## Authentication

All admin endpoints require authentication.

Include your access token in the request header:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Only users with administrator permissions can access these endpoints.

---

## API Endpoints

| Method | Endpoint                    | Description               |
| ------ | --------------------------- | ------------------------- |
| GET    | `/dashboard`                | Get dashboard statistics  |
| POST   | `/movies`                   | Create a movie            |
| PATCH  | `/movies/:id`               | Partially update a movie  |
| DELETE | `/movies/:id`               | Delete a movie            |
| POST   | `/movies/:movieId/trailers` | Add a trailer to a movie  |
| POST   | `/movies/:movieId/actors`   | Add an actor to a movie   |
| POST   | `/movies/:id/directors`     | Add a director to a movie |
| GET    | `/users`                    | Get all users             |
| DELETE | `/users/:id`                | Delete a user             |
| GET    | `/roles`                    | Get all available roles   |
| POST   | `/users/:userId/roles`      | Assign roles to a user    |

---

# 1. Dashboard API

## Get Dashboard Statistics

**Endpoint:** `GET /dashboard`

**Description:** Retrieves dashboard statistics, including total counts and recent movies and users.

**Success Response (200 OK):**

```json
{
  "stats": {
    "movies": 100,
    "users": 50,
    "reviews": 200,
    "watchlists": 30
  },
  "recentMovies": [
    {
      "id": 1,
      "title": "Inception",
      "releaseDate": "2010-07-16T00:00:00.000Z"
    }
  ],
  "recentUsers": [
    {
      "id": 1,
      "username": "john",
      "createdAt": "2026-12-18T10:00:00.000Z"
    }
  ]
}
```

**Error Response (500 Internal Server Error):**

```json
{
  "message": "Internal Server Error"
}
```

---

# 2. Movie Management APIs

## Create Movie

**Endpoint:** `POST /movies`

**Description:** Creates a new movie with optional genres, actors, and directors.

**Request Body:**

```json
{
  "title": "Inception",
  "description": "A thief who steals corporate secrets through dream-sharing technology.",
  "releaseDate": "2010-07-16",
  "duration": 148,
  "posterUrl": "https://example.com/inception-poster.jpg",
  "backdropUrl": "https://example.com/inception-backdrop.jpg",
  "language": "English",
  "genreIds": [1, 2],
  "actors": [
    {
      "actorId": 1,
      "characterName": "Cobb"
    },
    {
      "actorId": 2,
      "characterName": "Arthur"
    }
  ],
  "directorIds": [1]
}
```

**Required Fields:**

- `title`
- `description`

**Optional Fields:**

- `releaseDate`
- `duration`
- `posterUrl`
- `backdropUrl`
- `language`
- `genreIds`
- `actors`
- `directorIds`

**Success Response (201 Created):**

```json
{
  "message": "Movie created successfully",
  "movie": {
    "id": 1,
    "title": "Inception",
    "description": "A thief who steals corporate secrets through dream-sharing technology.",
    "releaseDate": "2010-07-16T00:00:00.000Z",
    "duration": 148,
    "posterUrl": "https://example.com/inception-poster.jpg",
    "backdropUrl": "https://example.com/inception-backdrop.jpg",
    "language": "English"
  }
}
```

**Error Response (400 Bad Request):**

```json
{
  "message": "Title and description are required"
}
```

**Error Response (500 Internal Server Error):**

```json
{
  "message": "Failed to create movie"
}
```

**Additional Information:**

- Uses Prisma transactions to create the movie and its relationships.
- Invalidates movie Redis cache after successful creation.

---

## Update Movie

**Endpoint:** `PATCH /movies/:id`

**Description:** Partially updates movie information and optionally replaces its genres, actors, and directors.

**URL Parameters:**

| Parameter | Type    | Description |
| --------- | ------- | ----------- |
| `id`      | Integer | Movie ID    |

**Request Body:**

```json
{
  "title": "Inception Updated",
  "description": "Updated movie description.",
  "releaseDate": "2010-07-16",
  "duration": 150,
  "posterUrl": "https://example.com/new-poster.jpg",
  "backdropUrl": "https://example.com/new-backdrop.jpg",
  "language": "English",
  "genreIds": [1, 3],
  "actors": [
    {
      "actorId": 1,
      "characterName": "Cobb"
    }
  ],
  "directorIds": [1]
}
```

All fields are optional. Only supplied movie fields are updated.

If `genreIds`, `actors`, or `directorIds` are supplied, their existing relationships are replaced with the supplied values.

Sending an empty array removes all existing relationships of that type.

**Success Response (200 OK):**

```json
{
  "message": "Movie updated successfully",
  "movie": {
    "id": 1,
    "title": "Inception Updated",
    "description": "Updated movie description."
  }
}
```

**Error Response (400 Bad Request):**

```json
{
  "message": "Invalid movie id"
}
```

**Error Response (404 Not Found):**

```json
{
  "message": "Movie not found"
}
```

**Error Response (500 Internal Server Error):**

```json
{
  "message": "Internal server error"
}
```

---

## Delete Movie

**Endpoint:** `DELETE /movies/:id`

**Description:** Deletes a movie by its ID.

**URL Parameters:**

| Parameter | Type    | Description |
| --------- | ------- | ----------- |
| `id`      | Integer | Movie ID    |

**Success Response (200 OK):**

```json
{
  "message": "Movie deleted successfully"
}
```

**Error Response (400 Bad Request):**

```json
{
  "message": "Invalid movie id"
}
```

**Error Response (404 Not Found):**

```json
{
  "message": "Movie not found"
}
```

**Error Response (500 Internal Server Error):**

```json
{
  "message": "Something went wrong"
}
```

**Additional Information:**

- Invalidates movie Redis cache after successful deletion.

---

# 3. Trailer Management API

## Add Trailer to Movie

**Endpoint:** `POST /movies/:movieId/trailers`

**Description:** Adds a YouTube trailer to an existing movie.

**URL Parameters:**

| Parameter | Type    | Description |
| --------- | ------- | ----------- |
| `movieId` | Integer | Movie ID    |

**Request Body:**

```json
{
  "title": "Official Trailer",
  "youtubeKey": "YoHD9XEInc0"
}
```

**Required Fields:**

- `title`
- `youtubeKey`

**Success Response (201 Created):**

```json
{
  "message": "Trailer created successfully",
  "trailer": {
    "id": 1,
    "title": "Official Trailer",
    "youtubeKey": "YoHD9XEInc0",
    "movieId": 1
  }
}
```

**Error Responses:**

400 Bad Request:

```json
{
  "message": "Invalid movie id"
}
```

400 Bad Request:

```json
{
  "message": "Title and youtube key are required."
}
```

400 Bad Request:

```json
{
  "message": "Invalid movieId (movie does not exist)"
}
```

409 Conflict:

```json
{
  "message": "This trailer already exists for the movie"
}
```

500 Internal Server Error:

```json
{
  "message": "Something went wrong"
}
```

---

# 4. Actor Management API

## Add Actor to Movie

**Endpoint:** `POST /movies/:movieId/actors`

**Description:** Adds an actor and their character name to a movie.

**URL Parameters:**

| Parameter | Type    | Description |
| --------- | ------- | ----------- |
| `movieId` | Integer | Movie ID    |

**Request Body:**

```json
{
  "actorId": 1,
  "characterName": "Cobb"
}
```

**Success Response (201 Created):**

```json
{
  "message": "Actor added to movie successfully",
  "movieActor": {
    "movieId": 1,
    "actorId": 1,
    "characterName": "Cobb"
  }
}
```

**Error Responses:**

400 Bad Request:

```json
{
  "message": "Invalid movie id"
}
```

400 Bad Request:

```json
{
  "message": "Invalid actor id"
}
```

404 Not Found:

```json
{
  "message": "Actor or movie not found"
}
```

409 Conflict:

```json
{
  "message": "This actor has already been added to this movie"
}
```

500 Internal Server Error:

```json
{
  "message": "Something went wrong"
}
```

---

# 5. Director Management API

## Add Director to Movie

**Endpoint:** `POST /movies/:id/directors`

**Description:** Adds a director to an existing movie.

**URL Parameters:**

| Parameter | Type    | Description |
| --------- | ------- | ----------- |
| `id`      | Integer | Movie ID    |

**Request Body:**

```json
{
  "directorId": 1
}
```

**Success Response (201 Created):**

```json
{
  "message": "Director is added to the movie"
}
```

**Error Responses:**

400 Bad Request:

```json
{
  "message": "Invalid movie id"
}
```

400 Bad Request:

```json
{
  "message": "Invalid actor id"
}
```

404 Not Found:

```json
{
  "message": "Director or movie not found"
}
```

409 Conflict:

```json
{
  "message": "This director has already been added to this movie"
}
```

500 Internal Server Error:

```json
{
  "message": "Something went wrong"
}
```

---

# 6. User Management APIs

## Get All Users

**Endpoint:** `GET /users`

**Description:** Retrieves all users with their assigned role names.

**Success Response (200 OK):**

```json
{
  "message": "This is all users (db)",
  "users": [
    {
      "id": 1,
      "name": "John",
      "username": "john",
      "email": "john@example.com",
      "roles": ["Admin", "User"]
    }
  ]
}
```

**Additional Information:**

- Passwords are excluded from the response.
- Results are cached in Redis for 60 seconds.
- A cache hit returns the message `This is all users (cache)`.
- A cache miss retrieves users from the database and stores the result in Redis.

**Error Response (500 Internal Server Error):**

```json
{
  "message": "Server error"
}
```

---

## Delete User

**Endpoint:** `DELETE /users/:id`

**Description:** Deletes a user and their associated user-role relationships.

**URL Parameters:**

| Parameter | Type    | Description |
| --------- | ------- | ----------- |
| `id`      | Integer | User ID     |

**Success Response (200 OK):**

```json
{
  "message": "User deleted successfully",
  "user": {
    "id": 1,
    "username": "john",
    "email": "john@example.com"
  }
}
```

**Error Response (400 Bad Request):**

```json
{
  "message": "Invalid user id"
}
```

**Error Response (500 Internal Server Error):**

```json
{
  "message": "Something went wrong."
}
```

---

# 7. Role Management APIs

## Get All Roles

**Endpoint:** `GET /roles`

**Description:** Retrieves all available roles.

**Success Response (200 OK):**

```json
[
  {
    "id": 1,
    "name": "Admin"
  },
  {
    "id": 2,
    "name": "User"
  }
]
```

**Error Response (500 Internal Server Error):**

```json
{
  "message": "Failed to fetch roles"
}
```

---

## Assign Roles to User

**Endpoint:** `POST /users/:userId/roles`

**Description:** Assigns roles to a user. This endpoint replaces the user's existing roles with the selected roles.

**URL Parameters:**

| Parameter | Type    | Description |
| --------- | ------- | ----------- |
| `userId`  | Integer | User ID     |

**Request Body:**

```json
{
  "roleIds": [1, 2]
}
```

**Validation Rules:**

- `userId` must be a positive integer.
- `roleIds` must be a non-empty array.
- Every role ID must be a positive integer.
- Duplicate role IDs are not allowed.
- The user must exist.
- All selected roles must exist.

**Success Response (200 OK):**

```json
{
  "message": "Roles assigned successfully"
}
```

**Error Responses:**

400 Bad Request:

```json
{
  "message": "Invalid user ID"
}
```

400 Bad Request:

```json
{
  "message": "Please select at least one role."
}
```

400 Bad Request:

```json
{
  "message": "Invalid role ID"
}
```

400 Bad Request:

```json
{
  "message": "Duplicate role IDs"
}
```

400 Bad Request:

```json
{
  "message": "One or more roles do not exist"
}
```

404 Not Found:

```json
{
  "message": "User not found"
}
```

500 Internal Server Error:

```json
{
  "message": "Internal server error"
}
```

---

# 8. Technical Notes

## Database Transactions

The following operations use Prisma transactions to maintain database consistency:

- Creating a movie with genres, actors, and directors.
- Updating a movie and its relationships.
- Deleting a user and their user-role relationships.
- Replacing a user's assigned roles.

## Redis Caching

- All users are cached using the key `user:all`.
- User cache expiration is 60 seconds.
- Movie cache keys matching `movies:*` are invalidated after movie creation and deletion.
