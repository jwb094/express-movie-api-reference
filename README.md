# Movie API

A small Express and TypeScript REST API for learning how an API is organized. It connects to PostgreSQL at startup and verifies the connection before it begins listening, but its movie CRUD operations still use an in-memory array, so movie changes are lost when the server restarts. It is an educational project, not a persistent production service.

## What the project demonstrates

- Setting up an Express server with JSON body parsing and request logging.
- Loading and validating configuration from environment variables.
- Creating a PostgreSQL connection pool with `pg` and failing fast if the database cannot be reached.
- Mounting routes under a shared API prefix.
- Separating route handlers, controllers, and validation middleware.
- Returning JSON responses with appropriate HTTP status codes.
- Using array methods to find, filter, add, update, and remove records.
- The difference between `PUT` and `PATCH` updates.
- Centralized handling of unexpected server errors.

## Project structure

```text
movie-api/
├── src/
│   ├── config/
│   │   ├── database.ts          # pg Pool + connectDatabase() startup check
│   │   └── env.ts               # loads .env and validates PORT / NODE_ENV / DATABASE_URL
│   ├── controllers/
│   │   └── movieController.ts   # in-memory CRUD handlers
│   ├── data/
│   │   └── movie.ts             # 25 sample movies held in an array
│   ├── middleware/
│   │   ├── errorHandler.ts
│   │   ├── requestLogger.ts
│   │   ├── validateCreateMovie.ts
│   │   ├── validatePatchMovie.ts
│   │   └── validateUpdateMovie.ts
│   ├── routes/
│   │   └── movieRoutes.ts
│   ├── utils/
│   │   └── AppError.ts
│   └── server.ts                # middleware, routes, DB-gated startup
├── .env.example                 # template for required environment variables
└── package.json
```

## Getting started

Prerequisites:

- Node.js and npm
- PostgreSQL running locally, or a PostgreSQL container (see [PostgreSQL setup](#postgresql-database-setup-and-connection))

From the `movie-api` directory:

```bash
npm install
```

Create your environment file, create the database, and fill in `DATABASE_URL` as described in [PostgreSQL setup](#postgresql-database-setup-and-connection):

```bash
cp .env.example .env
# then edit .env (for example, replace YOURPASSWORD with your PostgreSQL password)
```

Start the development server:

```bash
npm run dev
```

`npm run dev` runs the TypeScript source with `tsx watch`. The server must connect to PostgreSQL before it starts listening; if the database check fails, the process exits and no HTTP port is opened.

To compile the TypeScript and run the compiled server:

```bash
npm run build
npm start
```

`npm start` runs `dist/server.js`, so build first.

## PostgreSQL database setup and connection

The application depends on PostgreSQL at startup. [`src/config/database.ts`](./src/config/database.ts) creates a reusable `pg` connection pool from `DATABASE_URL`, and `connectDatabase()` runs `SELECT NOW()` against it as a connection check. [`src/server.ts`](./src/server.ts) awaits that check before calling `app.listen()`, so a reachable database is a precondition for serving requests.

> **Current scope:** the pool is used only for the startup `SELECT NOW()` check. The exported `pool` is not yet queried by the movie controllers, which still read and write the in-memory array in [`src/data/movie.ts`](./src/data/movie.ts). Connecting to PostgreSQL therefore does not yet persist movies.

### 1. Install and start PostgreSQL

Use a local PostgreSQL installation or Docker. Any recent version works; the examples below use port `5432`, the PostgreSQL default.

Check that the server is reachable:

```bash
psql --version
pg_isready
```

With Docker instead of a local installation:

```bash
docker run --name movie-api-postgres \
  -e POSTGRES_PASSWORD=YOURPASSWORD \
  -e POSTGRES_DB=movie_api_db \
  -p 5432:5432 \
  -d postgres:16
```

Replace `YOURPASSWORD` with the password you will use in `DATABASE_URL`.

### 2. Create the database

The connection string in `.env.example` expects a database named `movie_api_db`:

```bash
createdb movie_api_db
```

or, equivalently:

```bash
psql -d postgres -c "CREATE DATABASE movie_api_db;"
```

### 3. Configure environment variables

Copy the template and edit it:

```bash
cp .env.example .env
```

`.env.example` contains:

```dotenv
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:YOURPASSWORD@localhost:5432/movie_api_db
```

[`src/config/env.ts`](./src/config/env.ts) loads `.env` with `dotenv` and validates every value at startup:

| Variable | Required | Rules |
| --- | --- | --- |
| `PORT` | No | Defaults to `3000`. Must be an integer from `1` to `65535`. |
| `NODE_ENV` | Yes | Must be exactly one of `development`, `production`, or `test`. The server exits if it is missing or invalid. |
| `DATABASE_URL` | Yes | PostgreSQL connection string. The server exits if it is missing. |

`DATABASE_URL` has this shape:

```text
postgresql://USER:PASSWORD@HOST:PORT/DATABASE
               └────┬─────┘ └┬─┘ └┬┘ └────┬───┘
                 credentials  host port  database
```

For example, `postgresql://postgres:YOURPASSWORD@localhost:5432/movie_api_db` means user `postgres`, with password `YOURPASSWORD`, connecting to host `localhost` on port `5432`, database `movie_api_db`. If your local PostgreSQL user or password differs (for example, a macOS Homebrew installation that trusts your macOS username), adjust the user/password parts to match. URL-encode special characters in the password.

`.env` is ignored by git via `.gitignore`; only `.env.example` is committed.

### 4. Verify the database by hand

Before starting the API, confirm PostgreSQL accepts the same credentials:

```bash
psql "postgresql://postgres:YOURPASSWORD@localhost:5432/movie_api_db" -c "SELECT NOW();"
```

### 5. Start the server and check the output

```bash
npm run dev
```

On success you should see output like:

```text
Current environment: development
PostgreSQL database connected successfully.
Database server time: 2026-12-11 15:49:05.123456+00
Server running on port 3000
```

The `Database server time` line is the `now` value returned by the startup `SELECT NOW()` query in `connectDatabase()`. The HTTP server starts listening only after that query succeeds.

### Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `Missing DATABASE_URL configuration setting` | `DATABASE_URL` is unset or `.env` is missing | Copy `.env.example` to `.env` and set `DATABASE_URL`. |
| `Invalid NODE_ENV configuration setting` | `NODE_ENV` is missing or not `development`/`production`/`test` | Set one of those three values in `.env`. |
| `Invalid PORT configuration setting` | `PORT` is not an integer from `1` to `65535` | Fix or remove `PORT` (defaults to `3000`). |
| `Failed to connect to PostgreSQL: ... ECONNREFUSED` | PostgreSQL is not running, or host/port in `DATABASE_URL` is wrong | Start PostgreSQL (`pg_isready` should pass) and check the host and port. |
| `password authentication failed for user ...` | Password in `DATABASE_URL` does not match | Update the password in `DATABASE_URL` (URL-encoded if it contains special characters). |
| `database "movie_api_db" does not exist` | Database was not created | Run `createdb movie_api_db` (see step 2). |
| Server exits immediately with a connection error | The startup `SELECT NOW()` failed, so `connectDatabase()` calls `process.exit(1)` | Fix the connection using the rows above; the HTTP server intentionally never starts. |

### Connection workflow

How a process goes from environment configuration to a listening HTTP server:

```text
+---------------------------------------------------------------+
| 1. OPERATOR                                                   |
|    Install/start PostgreSQL -> create database movie_api_db   |
|    cp .env.example .env -> set DATABASE_URL (and PORT,        |
|    NODE_ENV)                                                  |
+------------------------------+----------------+---------------+
                               | npm run dev / npm start
                               v
+---------------------------------------------------------------+
| 2. src/config/env.ts                                          |
|    import "dotenv/config" loads .env into process.env         |
|    PORT         -> default 3000, integer 1..65535             |
|    NODE_ENV     -> required: development|production|test      |
|    DATABASE_URL -> required                                   |
|    invalid/missing -> console.error + process.exit(1)         |
+------------------------------+----------------+---------------+
                               | valid config
                               v
+---------------------------------------------------------------+
| 3. src/server.ts  startServer()                               |
|    await connectDatabase()        (BEFORE app.listen)         |
|    logs "Current environment: <NODE_ENV>"                     |
+------------------------------+----------------+---------------+
                               |
                               v
+---------------------------------------------------------------+
| 4. src/config/database.ts                                     |
|    const pool = new Pool({ connectionString: DATABASE_URL })  |
|    await pool.query("SELECT NOW()")  <- opens a pooled        |
|                                       connection, smoke test  |
+--------------------+----------------------+--------------------+
                     |                      |
              success|                      |failure
                     v                      v
+---------------------------+  +-------------------------------+
| Log "PostgreSQL database  |  | Log "Failed to connect to    |
| connected successfully."  |  | PostgreSQL:" + original error |
| Log database server time  |  | process.exit(1)               |
+-------------+-------------+  | HTTP server never starts      |
              |                +-------------------------------+
              v
+---------------------------------------------------------------+
| 5. src/server.ts  app.listen(PORT)                            |
|    Log "Server running on port <PORT>"                        |
|                                                               |
|    Requests: express.json() -> requestLogger ->               |
|    /api/movies router -> validators -> controllers ->         |
|    in-memory movie array (src/data/movie.ts)                  |
|    (pool is exported for future SQL; not queried per request) |
|                                                               |
|    Unmatched route / thrown AppError -> errorHandler (last)   |
+---------------------------------------------------------------+
```

Two details worth knowing:

- `new Pool(...)` does not open a connection by itself. The first `pool.query(...)` — the startup `SELECT NOW()` — is what actually connects, so connection problems surface inside `connectDatabase()`, not at pool creation.
- Because `app.listen()` is awaited after `connectDatabase()`, a database outage at startup means no HTTP listener at all, rather than a server that accepts requests and fails them one by one.

## Middleware flow

Requests pass through the middleware and routes in this order, as configured in [`src/server.ts`](./src/server.ts). Before any of this runs, `startServer()` awaits the PostgreSQL connection check described above; the commented-out health-check (`GET /`) and test-error (`GET /api/test-error`) routes in `server.ts` are not active.

1. `express.json()` parses incoming JSON request bodies.
2. [`requestLogger`](./src/middleware/requestLogger.ts) logs the HTTP method and URL, then calls `next()`.
3. The movie router handles requests under `/api/movies`. For `POST`, `PUT`, and `PATCH`, the corresponding validator checks the body before the controller runs: [`validateCreateMovie`](./src/middleware/validateCreateMovie.ts), [`validateUpdateMovie`](./src/middleware/validateUpdateMovie.ts), or [`validatePatchMovie`](./src/middleware/validatePatchMovie.ts).
4. Requests that reach the end of the routes pass to [`errorHandler`](./src/middleware/errorHandler.ts). It handles `AppError` instances and malformed JSON with structured JSON responses, and logs and converts unexpected errors to status `500`.

There is no active health-check or test-error route in `server.ts`. A request that does not match the movie router is converted into an `AppError` with status `404` and reaches the centralized handler.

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

The data file contains 25 sample records. They are examples, not a complete or authoritative catalog. `src/data/movie.ts` exports this array as shared in-memory state; the controllers in [`src/controllers/movieController.ts`](./src/controllers/movieController.ts) find, filter, mutate, and splice it directly. PostgreSQL is connected at startup (see above) but does not yet store these records, so creates, updates, and deletes are lost on restart.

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
| `GET` | `/api/movies` | Return all movies and their count. |
| `GET` | `/api/movies/:id` | Return one movie by ID. |
| `GET` | `/api/movies/year/:year` | Return movies released in the specified year. |
| `GET` | `/api/movies/genre/:genre` | Return movies whose genre contains the search text, case-insensitively. |
| `GET` | `/api/movies/ratings/:rating` | Return movies with a rating greater than or equal to the supplied integer value. |
| `POST` | `/api/movies` | Create a movie. |
| `PUT` | `/api/movies/:id` | Replace a movie. Supply all movie fields. |
| `PATCH` | `/api/movies/:id` | Update only supplied fields. |
| `DELETE` | `/api/movies/:id` | Delete a movie by ID. |

### GET /api/movies workflow

```text
Client request: GET /api/movies
        |
        v
+-----------------------------------------------+
| express.json() parses body (none for GET)     |
+------------------------+----------------------+
                         |
                         v
+-----------------------------------------------+
| requestLogger logs METHOD + URL, calls next() |
+------------------------+----------------------+
                         |
                         v
+-----------------------------------------------+
| movie router matches GET /api/movies          |
+------------------------+----------------------+
                         |
                         v
+-----------------------------------------------+
| getAllMovies controller                       |
|  1. const movies = await fetchAllMovies()     |
|     (reads in-memory array / DB in future)    |
|  2. if (movies.length === 0)                  |
|       -> 204 No Content                       |
|  3. else -> 200 OK { success, count, data }  |
+------------------------+----------------------+
                         |
                         v
+-----------------------------------------------+
| JSON response returned to client              |
+-----------------------------------------------+
```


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

Update with `PUT`. The validator requires `title`, `genre`, `year`, and `rating`. Because the current controller replaces every field, provide `director`, `durationMinutes`, `language`, and `country` as well:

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

Application and route errors include `success: false`, `status`, and a descriptive `message`. Malformed JSON returns the same shape with status `400`. Unexpected errors return `success: false` and `status: 500`; in `development`, `message` contains the underlying error message, while other environments return `message: "Internal Server Error"`.

Common status codes:

- `200 OK` — a read, update, or delete succeeded when movies exist.
- `201 Created` — a movie was created.
- `204 No Content` — the movie collection is empty (GET /api/movies with no movies).
- `400 Bad Request` — create/update data, movie IDs, year searches, or rating searches are invalid.
- `404 Not Found` — a movie or search result was not found, or no route matched.
- `500 Internal Server Error` — an unexpected error reached the centralized handler.

Create validation requires a non-empty `title` and `genre`, and a positive integer `year`. When optional values are provided, `rating` must be a number between 0 and 10, `director`, `language`, and `country` must be non-empty strings, and `durationMinutes` must be a positive integer. PUT validation requires `title`, `genre`, `year`, and `rating`; its controller also expects the optional metadata fields to be present. PATCH requires at least one recognized field and validates each supplied field. Movie IDs are assigned as one greater than the highest current ID.

Year searches reject invalid years with `400`. Genre matching is case-insensitive substring matching. The rating endpoint requires an integer from `0` to `10` and uses it as a minimum rating. Movie IDs are validated as positive integers. An empty movie collection returns `204` No Content, rather than a `data` array.

Configuration errors are not HTTP responses: invalid `PORT`, `NODE_ENV`, or `DATABASE_URL` values, and a failed startup database connection, all terminate the process with exit code `1` before the server listens (see [PostgreSQL setup](#troubleshooting)).

## Ideas for extending the project

- Replace the in-memory array with PostgreSQL queries through the existing `pool` in [`src/config/database.ts`](./src/config/database.ts), so movies persist across restarts.
- Add a `movies` table schema (and migrations or a seed script for the 25 sample records).
- Add automated tests for success, validation, and not-found cases.
- Add pagination and sorting to the collection endpoint.
- Enable the commented-out health-check endpoint in [`src/server.ts`](./src/server.ts) (optionally reporting database status), and close the pool gracefully on shutdown.
