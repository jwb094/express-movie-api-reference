# Movie API

A small Express and TypeScript REST API for learning how an API is organized. It connects to PostgreSQL at startup and verifies the connection before it begins listening, and its movie CRUD operations now query PostgreSQL through a service layer, so movie changes persist across server restarts. It is an educational project.

## What the project demonstrates

- Setting up an Express server with JSON body parsing and request logging.
- Loading and validating configuration from environment variables.
- Creating a PostgreSQL connection pool with `pg` and failing fast if the database cannot be reached.
- Mounting routes under a shared API prefix.
- Separating route handlers, controllers, and validation middleware.
- Returning JSON responses with appropriate HTTP status codes.
- Using parameterized SQL queries and transactions to read and update PostgreSQL records.
- Combining collection filters, sorting, and pagination in one query.
- The difference between `PUT` and `PATCH` updates.
- Centralized handling of unexpected server errors.
- Handling `SIGINT` and `SIGTERM` by stopping new requests, draining in-flight requests, and closing the PostgreSQL pool.
- Testing middleware, routes, database behavior, and centralized errors with Vitest and Supertest.

## Project structure

```text
movie-api/
├── src/
│   ├── app.ts                   # Express app, middleware, routes, and error handling
│   ├── server.ts                # loads environment, connects, listens, and handles graceful shutdown
│   ├── config/
│   │   ├── database.ts          # pg Pool + connectDatabase() startup check
│   │   └── env.ts               # validates PORT / NODE_ENV / DATABASE_URL
│   ├── controllers/
│   │   └── movieController.ts   # PostgreSQL-backed CRUD handlers
│   ├── data/
│   │   └── movie.ts             # 25 sample movies (legacy seed data)
│   ├── middleware/              # Request logging, error handling, and validation
│   │   ├── errorHandler.ts
│   │   ├── requestLogger.ts
│   │   ├── validateCreateMovie.ts
│   │   ├── validateGetAllMoviefields.ts
│   │   ├── validateGetMovieByGenre.ts
│   │   ├── validateGetMovieById.ts
│   │   ├── validateGetMovieByRating.ts
│   │   ├── validategetMovieByYear.ts
│   │   ├── validatePatchMovie.ts
│   │   └── validateUpdateMovie.ts
│   ├── models/
│   │   └── movieModel.ts        # PostgreSQL queries and transactions
│   ├── routes/                  # API endpoint and middleware/controller wiring
│   │   └── movieRoutes.ts       # Movie API route definitions
│   ├── services/
│   │   └── movieServices.ts     # Service functions called by controllers
│   ├── utils/
│   │   └── AppError.ts
├── test/
│   ├── app.test.ts              # Health-check and app-level requests
│   ├── database.test.ts         # PostgreSQL connection and database operations
│   ├── dbTransaction.test.ts    # PostgreSQL transaction rollback tests
│   ├── errorHandler.test.ts     # Centralized error-handler unit tests
│   ├── example.test.ts          # Basic Vitest example
│   ├── middleware.test.ts       # Direct middleware validation tests
│   ├── movies.test.ts           # Supertest route and HTTP response tests
│   └── serviceToModel.test.ts   # PostgreSQL-backed service create, read, and patch tests
├── vitest.config.ts             # Vitest discovery, Node environment, and test env loading
├── .env.example                 # template for required environment variables
├── .env.test                    # test-only environment configuration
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

> **Current scope:** the pool is queried by the movie services in `src/services/movieServices.ts`, which the controllers call. Movies are persisted in PostgreSQL.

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
|    movie services -> PostgreSQL                               |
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
3. The movie router handles requests under `/api/movies`. For `POST`, `PUT`, and `PATCH`, the corresponding validator checks the body before the controller runs: [`validateCreateMovie`](./src/middleware/validateCreateMovie.ts), [`validateUpdateMovie`](./src/middleware/validateUpdateMovie.ts), or [`validatePatchMovie`](./src/middleware/validatePatchMovie.ts). Controllers call the movie service layer, which executes parameterized SQL against PostgreSQL.
4. Requests that reach the end of the routes pass to [`errorHandler`](./src/middleware/errorHandler.ts). It handles `AppError` instances and malformed JSON with structured JSON responses, and logs and converts unexpected errors to status `500`.

There is no active health-check or test-error route in `server.ts`. A request that does not match the movie router is converted into an `AppError` with status `404` and reaches the centralized handler.

## Movie data

Movie responses are rows returned by the PostgreSQL service queries:

| Field | Type | Description |
| --- | --- | --- |
| `id` | number | Unique ID assigned when a movie is created. |
| `title` | string | Movie title. |
| `release_year` | number | Release year. |
| `rating` | number or `null` | Rating from 0 to 10. |
| `duration_minutes` | number or `null` | Runtime in minutes. |
| `director` | string or `null` | Director name, when assigned. |
| `genres` | string array | Associated genre names. |
| `language` | string or `null` | Primary language. |
| `country` | string or `null` | Country associated with the production. |

The data is stored in PostgreSQL. `src/services/movieServices.ts` runs SQL queries against the pool, and the controllers in [`src/controllers/movieController.ts`](./src/controllers/movieController.ts) call those services. `src/data/movie.ts` holds 25 legacy sample records and is no longer the source of truth.

Example record:

```json
{
  "id": 1,
  "title": "Inception",
  "release_year": 2010,
  "rating": 8.8,
  "duration_minutes": 148,
  "director": "Christopher Nolan",
  "genres": ["Sci-Fi"],
  "language": "English",
  "country": "United States"
}
```

## API reference

Movie endpoints use the `/api/movies` prefix. Requests with a JSON body should set `Content-Type: application/json`.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/movies` | Return a filtered, sorted, paginated page of movies. |
| `GET` | `/api/movies/:id` | Return one movie by ID. |
| `GET` | `/api/movies/year/:year` | Return movies released in the specified year. |
| `GET` | `/api/movies/genre/:genre` | Return movies with a matching genre name, case-insensitively. |
| `GET` | `/api/movies/ratings/:rating` | Return movies with a rating greater than or equal to the supplied value from 0 to 10. |
| `POST` | `/api/movies` | Create a movie. |
| `PUT` | `/api/movies/:id` | Replace a movie. Requires `title`, `genre`, `year`, and `rating`; omitted optional metadata fields are set to `null`. |
| `PATCH` | `/api/movies/:id` | Update only supplied fields. |
| `DELETE` | `/api/movies/:id` | Delete a movie by ID. |

### GET /api/movies workflow

```text
Client request: GET /api/movies?title=dark%20knight&year=2010&genre=Sci-Fi&minRating=8&page=1&limit=10&sortBy=rating&order=desc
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
| validateGetAllMovie checks query parameters   |
+------------------------+----------------------+
                         |
                         v
+-----------------------------------------------+
| getAllMovies parses/defaults query values     |
| -> movieServices delegates to movieModel      |
| model queries page/count; controller responds |
| 200 JSON with pagination metadata             |
+------------------------+----------------------+
                         |
                         v
+-----------------------------------------------+
| JSON response returned to client              |
+-----------------------------------------------+
```

The route runs `validateGetAllMovie` before the controller. The controller calls `movieServices.ts`, which delegates to `movieModel.ts` to build filters and execute parameterized page and count queries. Validation and processing errors go to the centralized `errorHandler`.

The collection endpoint accepts these query parameters:

| Parameter | Default | Validation and behavior |
| --- | --- | --- |
| `page` | `1` | Positive integer. Rows are skipped using `(page - 1) * limit`. |
| `limit` | `10` | Positive integer. Maximum number of movies in the page. |
| `year` | none | Positive integer matched exactly against `release_year`. |
| `genre` | none | Non-empty string matched case-insensitively against genre names. |
| `title` | none | Non-empty string matched case-insensitively against any part of the title or director name. |
| `minRating` | none | Number from `0` to `10`; matches movies whose rating is at least this value. |
| `sortBy` | `id` | One of `title`, `release_year`, `rating`, `id`, `duration_minutes`, `language`, or `country`. |
| `order` | `asc` | One of `asc` or `desc`, case-insensitive. |

Filters are combined with SQL `AND` logic. `title` performs a partial match against movie titles and director names, so `title=dark%20knight` matches either, regardless of case. `total` and `totalPages` describe the filtered result set, not only the current page.

List movies:

```bash
curl http://localhost:3000/api/movies
```

Filter, sort, and paginate the collection:

```bash
curl "http://localhost:3000/api/movies?title=dark%20knight&year=2010&genre=Sci-Fi&minRating=8&page=1&limit=10&sortBy=rating&order=desc"
```

Search by title alone:

```bash
curl "http://localhost:3000/api/movies?title=dark%20knight"
```

Use the dedicated search routes for year, genre, or minimum rating:

```bash
curl http://localhost:3000/api/movies/year/2010
curl http://localhost:3000/api/movies/genre/Sci-Fi
curl http://localhost:3000/api/movies/ratings/8
```

The genre search compares the complete genre name case-insensitively. The rating path value may be any number from 0 to 10.

Create a movie. `title`, `genre`, and `year` are required. Optional `rating`, `durationMinutes`, `director`, `language`, and `country` values are stored as `null` when omitted. The genre must already exist in the database; a supplied director must match a director record.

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

Update with `PUT`. The validator requires `title`, `genre`, `year`, and `rating`. Optional `director`, `durationMinutes`, `language`, and `country` values are set to `null` when omitted:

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

Responses use JSON. Successful collection and search responses include `success`, `count`, and `data`. Collection responses also include `page`, `limit`, `total`, and `totalPages`. Single movie reads include `success` and `data`. Create, update, and delete responses include `success` and a message; create and update return the movie in `data`. An empty collection response uses status `200 OK` with `count: 0`, an empty `data` array, and a descriptive `message`.

Application and route errors include `success: false`, `status`, and a descriptive `message`. Malformed JSON returns the same shape with status `400`. Unexpected errors return `success: false` and `status: 500`; in `development`, `message` contains the underlying error message, while other environments return `message: "Internal Server Error"`.

Common status codes:

- `200 OK` — a read, update, or delete succeeded. It is also used for an empty filtered movie collection.
- `201 Created` — a movie was created.
- `400 Bad Request` — create/update data, movie IDs, collection query parameters, year searches, or rating searches are invalid.
- `404 Not Found` — a movie or search result was not found, or no route matched.
- `500 Internal Server Error` — an unexpected error reached the centralized handler.

Create validation requires a non-empty `title` and `genre`, and a positive integer `year`. When optional values are provided, `rating` must be a number between 0 and 10, `director`, `language`, and `country` must be non-empty strings, and `durationMinutes` must be a positive integer. PUT validation requires `title`, `genre`, `year`, and `rating`; omitted optional metadata fields are stored as `null`. PATCH requires at least one recognized field and validates each supplied field. Movie IDs are assigned by PostgreSQL.

Collection pagination requires positive integer `page` and `limit` values. Sorting is limited to `title`, `release_year`, `rating`, and `id`; sorting direction must be `asc` or `desc`. Collection filters accept a positive integer `year`, a non-empty `genre`, a non-empty `title`, or a minimum rating between `0` and `10`. Title filtering is a case-insensitive partial match. Year searches reject invalid years with `400`. Genre matching is case-insensitive and requires a matching genre name. The rating endpoint accepts a number from `0` to `10` and uses it as a minimum rating. Movie IDs are validated as positive integers. A collection with no matches returns `200` OK with an empty data array.

Configuration errors are not HTTP responses: invalid `PORT`, `NODE_ENV`, or `DATABASE_URL` values, and a failed startup database connection, all terminate the process with exit code `1` before the server listens (see [PostgreSQL setup](#troubleshooting)).

## Testing

The project uses [Vitest](https://vitest.dev/) as the test runner and assertion library. HTTP integration tests use [Supertest](https://github.com/ladjs/supertest) to send requests to the Express app from Vitest without manually starting `src/server.ts`.

`vitest.config.ts` discovers `test/**/*.test.ts` files and uses Vitest's Node environment. It loads `.env.test` with `dotenv`, so tests can use a separate test database instead of the development database.

Create or verify `.env.test` before running database or route tests:

```dotenv
NODE_ENV=test
DATABASE_URL=postgresql://postgres:YOURPASSWORD@localhost:5432/movie_api_test_db
```

Create the test database and apply the project schemas before running database-dependent tests:

```bash
createdb movie_api_test_db
psql "postgresql://postgres:YOURPASSWORD@localhost:5432/movie_api_test_db" \
  -f movie_api_test_schema.sql
psql "postgresql://postgres:YOURPASSWORD@localhost:5432/movie_api_test_db" \
  -f schema/testDB_test_data_seed.sql
```

Run the test suite in watch mode:

```bash
npm test
```

Run the suite once, including the database and HTTP integration tests:

```bash
npm test -- --run
```

Run one test file while developing:

```bash
npx vitest --run test/middleware.test.ts
npx vitest --run test/movies.test.ts
npx vitest --run test/dbTransaction.test.ts
npx vitest --run test/serviceToModel.test.ts
npx vitest --run test/errorHandler.test.ts
```

The current test files cover these areas:

| Test file | Framework and approach | Coverage |
| --- | --- | --- |
| `test/app.test.ts` | Vitest + Supertest | Health-check response through the exported Express app. |
| `test/movies.test.ts` | Vitest + Supertest | Movie collection, validation, reads, updates, deletion, and year searches over HTTP. |
| `test/middleware.test.ts` | Vitest mocks | Middleware behavior when called directly, including forwarding `next()` and rejecting invalid values. |
| `test/errorHandler.test.ts` | Vitest mocks | Development and production responses from the centralized error handler. |
| `test/database.test.ts` | Vitest + Supertest + `pg` Pool | Test database identity and direct PostgreSQL insert/retrieval behavior. |
| `test/dbTransaction.test.ts` | Vitest + PostgreSQL test database | Verifies database constraint failures and transaction rollback, including reverting a patch when a later operation fails. |
| `test/serviceToModel.test.ts` | Vitest + PostgreSQL test database | Service-to-model integration for creating, fetching by ID/year, and patching movies; removes test-created movies after each test. |
| `test/example.test.ts` | Vitest | Minimal assertion example. |

Vitest is used with:

- `describe()` to group related tests.
- `it()` for individual test cases.
- `it.each()` for reusable request/response test variations.
- `expect()` for HTTP status, JSON body, and mock assertions.
- `vi.fn()`, `vi.spyOn()`, and `vi.stubEnv()` for middleware mocks and environment configuration.

Supertest wraps the Express app exported by `src/app.ts` and supports requests such as:

```ts
const response = await request(app).get("/api/movies");
const updateResponse = await request(app)
  .patch("/api/movies/620")
  .send({ rating: 2.2 });
```

Database, route, service-to-model, and transaction tests use a dedicated PostgreSQL test database because they may insert, update, or delete records. The service-to-model and transaction tests create real movies and remove them after each test. `.env.test` is ignored by git and should point to `movie_api_test_db`, not the development database.

## Ideas for extending the project

- Add isolated setup and teardown for every database-dependent route test.
- Add success and not-found response coverage for each CRUD operation.
