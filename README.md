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
<<<<<<< HEAD
4. Requests that do not match a route are passed to [`errorHandler`](./src/middleware/errorHandler.ts) as a `404`. The handler also formats application errors, malformed JSON errors, and unexpected errors.

There is no active health-check or test-error route. `GET /` and `GET /api/test-error` currently return `404`.
=======
4. Requests that reach the end of the routes pass to [`errorHandler`](./src/middleware/errorHandler.ts). It handles `AppError` instances and malformed JSON with structured JSON responses, and logs and converts unexpected errors to status `500`.

There is no active health-check or test-error route in `server.ts`. A request that does not match the movie router is converted into an `AppError` with status `404` and reaches the centralized handler.
>>>>>>> feature/error_request_handler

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
<<<<<<< HEAD
| `GET` | `/` | Not a registered route; returns `404`. |
=======
>>>>>>> feature/error_request_handler
| `GET` | `/api/movies` | Return all movies and their count. |
| `GET` | `/api/movies/:id` | Return one movie by ID. |
| `GET` | `/api/movies/year/:year` | Return movies released in the specified year. |
| `GET` | `/api/movies/genre/:genre` | Return movies whose genre contains the search text, case-insensitively. |
<<<<<<< HEAD
| `GET` | `/api/movies/ratings/:rating` | Return movies with a rating greater than or equal to the supplied value. |
| `POST` | `/api/movies` | Create a movie. |
| `PUT` | `/api/movies/:id` | Replace a movie. Supply all movie fields. |
=======
| `GET` | `/api/movies/ratings/:rating` | Return movies with a rating greater than or equal to the supplied integer value. |
| `POST` | `/api/movies` | Create a movie. |
| `PUT` | `/api/movies/:id` | Replace an existing movie from required fields and metadata. |
>>>>>>> feature/error_request_handler
| `PATCH` | `/api/movies/:id` | Update only supplied fields. |
| `DELETE` | `/api/movies/:id` | Delete a movie by ID. |

### Example requests

List movies:

```bash
curl http://localhost:3000/api/movies
```

Filter by year, genre substring, or minimum rating:

```bash
curl http://localhost:3000/api/movies/year/2010
curl http://localhost:3000/api/movies/genre/Sci-Fi
curl http://localhost:3000/api/movies/ratings/8
```

The genre search matches a case-insensitive substring, so `fi` also matches `Sci-Fi`. The rating path value must be an integer from 0 to 10.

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

<<<<<<< HEAD
Replace a movie with `PUT`. Although validation requires only `title`, `genre`, `year`, and `rating`, the controller also reads `director`, `durationMinutes`, `language`, and `country` directly. Supply all fields to avoid an error and unintended `NaN` value:
=======
Update with `PUT`. The validator requires `title`, `genre`, `year`, and `rating`. Because the current controller replaces every field, provide `director`, `durationMinutes`, `language`, and `country` as well:
>>>>>>> feature/error_request_handler

```bash
curl -X PUT http://localhost:3000/api/movies/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title",
    "genre": "Drama",
    "year": 2024,
    "rating": 7.2,
    "director": "Example Director",
    "durationMinutes": 110,
    "language": "English",
    "country": "United States"
  }'
```

Delete a movie:

```bash
curl -X DELETE http://localhost:3000/api/movies/1
```

## Responses and validation

Responses use JSON. Successful collection and search responses include `success`, `count`, and `data`. Single movie reads include `success` and `data`. Create, update, and delete responses include `success` and a message; create returns the new record as `newMovie`, while updates return it as `data`.

Application and route errors include `success: false`, `status`, and a descriptive `message`. Malformed JSON returns the same shape with status `400`. Unexpected errors return `success: false`, `status: 500`, and `message: "Internal Server Error"`.

Common status codes:

- `200 OK` — a read, update, or delete succeeded.
- `201 Created` — a movie was created.
<<<<<<< HEAD
- `400 Bad Request` — request data, movie ID, year, or rating search value is invalid.
- `404 Not Found` — a movie or search result was not found.
=======
- `400 Bad Request` — create/update data is invalid or the year search parameter is invalid.
- `404 Not Found` — a movie or search result was not found, or no route matched.
>>>>>>> feature/error_request_handler
- `500 Internal Server Error` — an unexpected error reached the centralized handler.

Create validation requires a non-empty `title` and `genre`, and a positive integer `year`. When optional values are provided, `rating` must be a number between 0 and 10, `director`, `language`, and `country` must be non-empty strings, and `durationMinutes` must be a positive integer. PUT validation requires `title`, `genre`, `year`, and `rating`; its controller also expects the optional metadata fields to be present. PATCH requires at least one recognized field and validates each supplied field. Movie IDs are assigned as one greater than the highest current ID.

<<<<<<< HEAD
Year searches reject invalid years with `400`. Genre matching is case-insensitive substring matching. The rating endpoint uses its integer path value as a minimum rating and rejects values outside 0–10. Movie IDs must be positive integers. Searches with no matching movies and lookups/deletes/updates for missing IDs return `404`.
=======
Year searches reject invalid years with `400`. Genre matching is case-insensitive substring matching. The rating endpoint requires an integer from `0` to `10` and uses it as a minimum rating. Movie IDs are validated as positive integers. An empty movie collection returns `200` with `success: true`, `count: 0`, and a `message`, rather than a `data` array.
>>>>>>> feature/error_request_handler

## Ideas for extending the project

- Replace the in-memory array with MongoDB and a Mongoose model.
- Add automated tests for success, validation, and not-found cases.
- Add pagination and sorting to the collection endpoint.
<<<<<<< HEAD
- Add a health-check endpoint.
=======
>>>>>>> feature/error_request_handler
- Move the port into an environment variable.
