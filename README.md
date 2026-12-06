# Movie API

A small Express and TypeScript REST API for learning how an API is organized. It stores movies in an in-memory array, so changes are lost when the server restarts. It is an educational project, not a persistent production service.

## What the project demonstrates

- Setting up an Express server with JSON body parsing and request logging.
- Mounting routes under a shared API prefix.
- Separating route handlers, controllers, and validation middleware.
- Returning JSON responses with appropriate HTTP status codes.
- Using array methods to find, filter, add, update, and remove records.
- The difference between `PUT` and `PATCH` updates.
- Centralized handling of unexpected server errors.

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

`npm start` runs `dist/server.js`, so build first.

## Middleware flow

Requests pass through the middleware and routes in this order, as configured in [`src/server.ts`](./src/server.ts):

1. `express.json()` parses incoming JSON request bodies.
2. [`requestLogger`](./src/middleware/requestLogger.ts) logs the HTTP method and URL, then calls `next()`.
3. The movie router handles requests under `/api/movies`. For `POST`, `PUT`, and `PATCH`, the corresponding validator checks the body before the controller runs: [`validateCreateMovie`](./src/middleware/validateCreateMovie.ts), [`validateUpdateMovie`](./src/middleware/validateUpdateMovie.ts), or [`validatePatchMovie`](./src/middleware/validatePatchMovie.ts).
4. Requests that reach the end of the routes pass to [`errorHandler`](./src/middleware/errorHandler.ts). It logs unexpected errors and responds with status `500` and a JSON error message.

The root route (`GET /`) is a health check, and `GET /api/test-error` deliberately passes an error to the centralized handler. The movie router is currently mounted twice in `server.ts`; the first matching route handles each request.

## Movie data

Each record contains these fields:

| Field | Type | Description |
| --- | --- | --- |
| `id` | number | Unique ID assigned when a movie is created. |
| `title` | string | Movie title. |
| `genre` | string | Movie genre. |
| `year` | number | Release year. |
| `rating` | number | Rating from 0 to 10. |
| `director` | string | Director name. |
| `durationMinutes` | number | Runtime in minutes. |
| `language` | string | Primary language. |
| `country` | string | Country associated with the production. |

The data file contains 25 sample records. They are examples, not a complete or authoritative catalog.

Example record:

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

Movie endpoints use the `/api/movies` prefix. Requests with a JSON body should set `Content-Type: application/json`.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | Health check. |
| `GET` | `/api/movies` | Return all movies and their count. |
| `GET` | `/api/movies/:id` | Return one movie by ID. |
| `GET` | `/api/movies/year/:year` | Return movies released in the specified year. |
| `GET` | `/api/movies/genre/:genre` | Return movies with an exact, case-insensitive genre match. |
| `GET` | `/api/movies/ratings/:rating` | Return movies with a rating greater than or equal to the supplied value. |
| `POST` | `/api/movies` | Create a movie. |
| `PUT` | `/api/movies/:id` | Update required fields and any supplied optional fields. |
| `PATCH` | `/api/movies/:id` | Update only supplied fields. |
| `DELETE` | `/api/movies/:id` | Delete a movie by ID. |
| `GET` | `/api/test-error` | Deliberately trigger the error handler (development/debugging). |

### Example requests

Check that the server is running and list movies:

```bash
curl http://localhost:3000/
curl http://localhost:3000/api/movies
```

Filter by year, exact genre, or minimum rating:

```bash
curl http://localhost:3000/api/movies/year/2010
curl http://localhost:3000/api/movies/genre/Sci-Fi
curl http://localhost:3000/api/movies/ratings/8
```

Create a movie. `title`, `genre`, and `year` are required. Optional values default to `rating: 0`, `durationMinutes: 0`, and `"Unknown"` for `director`, `language`, and `country`.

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

Update selected fields with `PATCH`:

```bash
curl -X PATCH http://localhost:3000/api/movies/1 \
  -H "Content-Type: application/json" \
  -d '{"rating": 9.1, "language": "English"}'
```

Update with `PUT`. The current validator requires `title`, `genre`, `year`, and `rating`; optional metadata is retained when omitted:

```bash
curl -X PUT http://localhost:3000/api/movies/1 \
  -H "Content-Type: application/json" \
  -d '{"title": "Updated Title", "genre": "Drama", "year": 2024, "rating": 7.2}'
```

Delete a movie:

```bash
curl -X DELETE http://localhost:3000/api/movies/1
```

## Responses and validation

Responses use JSON. Successful collection and search responses include `success`, `count`, and `data`. Single movie reads include `success` and `data`. Create, update, and delete responses include `success` and a message; create returns the new record as `newMovie`, while updates return it as `data`. Errors include `success: false` and a descriptive `message`, except unexpected errors, which return `Internal Server Error`.

Common status codes:

- `200 OK` — a read, update, or delete succeeded.
- `201 Created` — a movie was created.
- `400 Bad Request` — create/update data is invalid or the year search parameter is invalid.
- `404 Not Found` — a movie or search result was not found.
- `500 Internal Server Error` — an unexpected error reached the centralized handler.

Create validation requires a non-empty `title` and `genre`, and a positive integer `year`. When optional values are provided, `rating` must be between 0 and 10, `director`, `language`, and `country` must be non-empty strings, and `durationMinutes` must be a positive integer. PUT requires `title`, `genre`, `year`, and `rating`; PATCH requires at least one recognized field and validates each supplied field. Movie IDs are assigned as one greater than the highest current ID.

Year searches reject invalid years with `400`. Genre matching is exact but case-insensitive. The rating endpoint uses its path value as a minimum rating. Movie IDs and rating search values are converted to numbers by the controllers; unlike year searches, those path values do not currently have explicit format validation.

## Ideas for extending the project

- Replace the in-memory array with MongoDB and a Mongoose model.
- Add automated tests for success, validation, and not-found cases.
- Add pagination and sorting to the collection endpoint.
- Validate route IDs and rating search values.
- Move the port into an environment variable.
