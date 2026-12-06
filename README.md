# Movie API

A small Express and TypeScript project for learning how a REST API is organized. It uses an in-memory movie collection, so it is intended as an educational and reference project rather than a persistent production service.

## What this project demonstrates

- Setting up an Express server and JSON body parsing.
- Mounting a router under a common API prefix.
- Connecting HTTP methods and paths to controller functions.
- Reading route parameters and request bodies.
- Validating input and returning appropriate HTTP status codes.
- Using array methods to find, filter, add, update, and remove records.
- The difference between replacing data with `PUT` and changing selected fields with `PATCH`.

## Request workflow

The request passes through three main files:

1. [`src/server.ts`](./src/server.ts) configures Express, parses JSON request bodies, and mounts the movie router at `/api/movies`.
2. [`src/routes/movieRoutes.ts`](./src/routes/movieRoutes.ts) maps HTTP methods and URL paths to controller functions.
3. [`src/controllers/movieController.ts`](./src/controllers/movieController.ts) reads the request, validates input, operates on the data, and sends a response.

The shared sample records are stored in [`src/data/movie.ts`](./src/data/movie.ts). Since this is an in-memory array, changes made through the API are lost when the server restarts.

### Middleware flow

The server skips JSON body parsing for `GET` and `HEAD` requests, since read requests should not need a body. For other methods, Express parses JSON before [`src/middleware/requestLogger.ts`](./src/middleware/requestLogger.ts) logs the method and URL. The [`validateMovie` middleware](./src/middleware/validateMovie.ts) is attached to `POST /api/movies` and checks the body object, non-empty `title` and `genre`, and positive integer `year`.

## Getting started

From the `movie-api` directory:

```bash
npm install
npm run dev
```

The development server listens on port `3000`.

To compile the TypeScript and run the compiled server:

```bash
npm run build
npm start
```

`npm start` runs the compiled `dist/server.js`, so build first.

## Movie data

Each movie record contains:

| Field | Type | Description |
| --- | --- | --- |
| `id` | number | Unique identifier assigned by the API when creating a movie. |
| `title` | string | Movie title. |
| `genre` | string | Movie genre. |
| `year` | number | Release year. |
| `rating` | number | Rating from 0 to 10. |
| `director` | string | Director name. |
| `durationMinutes` | number | Runtime in minutes. |
| `language` | string | Primary language. |
| `country` | string | Country associated with the production. |

The data file currently contains 25 sample records. Several films share a release year, so the year filter can return multiple results. These are seed examples, not a complete or authoritative movie catalog.

Example:

```json
{
  "id": 1,
  "title": "Inception",
  "genre": "Sci-Fi",
  "year": 2010,
  "rating": 8.8,
  "director": "Christopher Nolan",
  "durationMinutes": 148,
  "language": "English",
  "country": "United States"
}
```

## API reference

All movie endpoints use the `/api/movies` prefix. Requests with a JSON body should use the `Content-Type: application/json` header.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/movies` | Return all movies and their count. |
| `GET` | `/api/movies/:id` | Return one movie by ID. |
| `GET` | `/api/movies/year/:year` | Return movies released in the specified year. |
| `GET` | `/api/movies/genre/:genre` | Return movies with an exact genre match (case-insensitive). |
| `GET` | `/api/movies/ratings/:rating` | Return movies with a rating greater than or equal to the supplied value. |
| `POST` | `/api/movies` | Create a movie. |
| `PUT` | `/api/movies/:id` | Update the required fields `title`, `genre`, and `year`. Optional metadata is retained if omitted. |
| `PATCH` | `/api/movies/:id` | Update only the supplied movie fields. |
| `DELETE` | `/api/movies/:id` | Delete a movie by ID. |

### Example requests

List all movies:

```bash
curl http://localhost:3000/api/movies
```

Filter by year, genre, or minimum rating:

```bash
curl http://localhost:3000/api/movies/year/2010
curl http://localhost:3000/api/movies/genre/sci
curl http://localhost:3000/api/movies/ratings/8
```

Create a movie. `title`, `genre`, and `year` are required. If optional fields are omitted, `rating`, `durationMinutes`, `language`, and `country` default to `0`, `0`, `"Unknown"`, and `"Unknown"` respectively; `director` defaults to `"Unknown"`.

```bash
curl -X POST http://localhost:3000/api/movies \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Example Film",
    "genre": "Drama",
    "year": 2024,
    "rating": 7.5,
    "director": "Example Director",
    "durationMinutes": 110,
    "language": "English",
    "country": "United States"
  }'
```

Update a subset of a movie with `PATCH`:

```bash
curl -X PATCH http://localhost:3000/api/movies/1 \
  -H "Content-Type: application/json" \
  -d '{"rating": 9.1, "language": "English"}'
```

Replace the required movie fields with `PUT`:

```bash
curl -X PUT http://localhost:3000/api/movies/1 \
  -H "Content-Type: application/json" \
  -d '{"title": "Updated Title", "genre": "Drama", "year": 2024}'
```

Delete a movie:

```bash
curl -X DELETE http://localhost:3000/api/movies/1
```

## Response and validation notes

Responses are JSON. Successful list and search responses include `success`, `count`, and `data`; a single-record response includes `success` and `data`. Errors include `success: false` and a descriptive `message`.

Common status codes:

- `200 OK` — a read, update, or delete succeeded.
- `201 Created` — a movie was created.
- `400 Bad Request` — request data is invalid or a required field is missing.
- `404 Not Found` — no matching movie or search result exists.

The create-route middleware validates the body object, non-empty `title` and `genre`, and a positive integer `year`. The PUT and PATCH controllers also validate optional metadata when it is supplied: `rating` must be between 0 and 10, `director`, `language`, and `country` must be non-empty strings, and `durationMinutes` must be a positive integer. PATCH requires at least one recognized field. The `id` is generated by taking one greater than the highest current ID.

The year search rejects invalid years with `400 Bad Request`. Genre matching is exact but case-insensitive. The rating route treats its path parameter as a minimum rating and returns movies whose rating is greater than or equal to it.

## Ideas for extending the project

- Replace the in-memory array with MongoDB and a Mongoose model.
- Add automated tests for success, validation, and not-found cases.
- Add pagination and sorting to the collection endpoint.
- Improve validation for route parameters and rating search values.
- Move the port into an environment variable.
