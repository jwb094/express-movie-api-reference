import { pool } from "../config/database.js";
import type { PoolClient } from "pg";
import { AppError } from "../utils/AppError.js";
// Retrieve all movies from PostgreSQL.
export async function fetchAllMovies() {
  const result = await pool.query(`
    SELECT
      m.id,
      m.title,
      m.release_year,
      m.rating,
      m.duration_minutes,
      m.language,
      m.country,
      CONCAT(d.first_name, ' ', d.last_name) AS director,
      COALESCE(
            ARRAY_AGG(DISTINCT g.name) FILTER (WHERE g.name IS NOT NULL),
            ARRAY[]::varchar[]
        ) AS genres
    FROM movies m
    LEFT JOIN directors d
      ON m.director_id = d.id
    LEFT JOIN movie_genres mg
      ON m.id = mg.movie_id
    LEFT JOIN genres g
      ON mg.genre_id = g.id
    GROUP BY
      m.id,
      d.first_name,
      d.last_name
    ORDER BY m.id;
  `);

  return result.rows;
}

// Retrieve a single movie by ID from PostgreSQL.
// export async function fetchMovieById(movieId: number) {
//   const result = await pool.query(
//     `
//     SELECT
//       m.id,
//       m.title,
//       m.release_year,
//       m.rating,
//       m.duration_minutes,
//       m.language,
//       m.country,
//       CONCAT(d.first_name, ' ', d.last_name) AS director,
//       COALESCE(
//             ARRAY_AGG(DISTINCT g.name) FILTER (WHERE g.name IS NOT NULL),
//             ARRAY[]::varchar[]
//         ) AS genres
//     FROM movies m
//     LEFT JOIN directors d
//       ON m.director_id = d.id
//     LEFT JOIN movie_genres mg
//       ON m.id = mg.movie_id
//     LEFT JOIN genres g
//       ON mg.genre_id = g.id
//       WHERE m.id = $1
//     GROUP BY
//       m.id,
//       d.first_name,
//       d.last_name
//     ORDER BY m.id;
//   `,
//     [movieId],
//   );

//   return result.rows[0];
// }

export async function fetchMovieById(movieId: number, client?: PoolClient) {
  const db = client ?? pool;

  const result = await db.query(
    `SELECT
      m.id,
      m.title,
      m.release_year,
      m.rating,
      m.duration_minutes,
      m.language,
      m.country,
      CONCAT(d.first_name, ' ', d.last_name) AS director,
      COALESCE(
        ARRAY_AGG(DISTINCT g.name) FILTER (WHERE g.name IS NOT NULL),
        ARRAY[]::varchar[]
      ) AS genres
    FROM movies m
    LEFT JOIN directors d ON m.director_id = d.id
    LEFT JOIN movie_genres mg ON m.id = mg.movie_id
    LEFT JOIN genres g ON mg.genre_id = g.id
    WHERE m.id = $1
    GROUP BY m.id, d.first_name, d.last_name;`,
    [movieId],
  );

  return result.rows[0];
}

// Retrieve all movies by release year from PostgreSQL.
export async function fetchMovieByYear(year: number) {
  const result = await pool.query(
    `
      SELECT
        m.id,
        m.title,
        m.release_year,
        m.rating,
        m.duration_minutes,
        m.language,
        m.country,
        CONCAT(d.first_name, ' ', d.last_name) AS director,
        COALESCE(
          ARRAY_AGG(DISTINCT g.name) FILTER (WHERE g.name IS NOT NULL),
          ARRAY[]::varchar[]
        ) AS genres
      FROM movies m
      LEFT JOIN directors d
        ON m.director_id = d.id
      LEFT JOIN movie_genres mg
        ON m.id = mg.movie_id
      LEFT JOIN genres g
        ON mg.genre_id = g.id
      WHERE m.release_year = $1
      GROUP BY
        m.id,
        d.first_name,
        d.last_name
      ORDER BY m.id;
    `,
    [year],
  );

  return result.rows;
}

// Retrieve all movies by Genre from PostgreSQL.
export async function fetchMovieByGenre(genre: string) {
  const result = await pool.query(
    `
    SELECT
      m.id,
      m.title,
      m.release_year,
      m.rating,
      m.duration_minutes,
      m.language,
      m.country,
      CONCAT(d.first_name, ' ', d.last_name) AS director,
      COALESCE(
            ARRAY_AGG(DISTINCT g.name) FILTER (WHERE g.name IS NOT NULL),
            ARRAY[]::varchar[]
        ) AS genres
    FROM movies m
    LEFT JOIN directors d
      ON m.director_id = d.id
    LEFT JOIN movie_genres mg
      ON m.id = mg.movie_id
    LEFT JOIN genres g
      ON mg.genre_id = g.id
      WHERE g.name ILIKE $1
    GROUP BY
      m.id,
      d.first_name,
      d.last_name
    ORDER BY m.id;
    `,
    [genre],
  );

  return result.rows;
}

// Retrieve all movies by release year from PostgreSQL.
export async function fetchMovieByRating(rating: number) {
  const result = await pool.query(
    `
      SELECT
        m.id,
        m.title,
        m.release_year,
        m.rating,
        m.duration_minutes,
        m.language,
        m.country,
        CONCAT(d.first_name, ' ', d.last_name) AS director,
        COALESCE(
          ARRAY_AGG(DISTINCT g.name) FILTER (WHERE g.name IS NOT NULL),
          ARRAY[]::varchar[]
        ) AS genres
      FROM movies m
      LEFT JOIN directors d
        ON m.director_id = d.id
      LEFT JOIN movie_genres mg
        ON m.id = mg.movie_id
      LEFT JOIN genres g
        ON mg.genre_id = g.id
      WHERE m.rating >= $1
      GROUP BY
        m.id,
        d.first_name,
        d.last_name
      ORDER BY m.id;
    `,
    [rating],
  );

  return result.rows;
}

export async function createMovieInDatabase(
  title: string,
  release_year: number,
  duration_minutes: number | null,
  rating: number | null,
  language: string | null,
  country: string | null,
  genre: string,
  director?: string,
) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find the director ID if a director was supplied.
    let directorId: string | null = null;

    if (director) {
      const directorResult = await client.query(
        `SELECT id
         FROM directors
         WHERE LOWER(CONCAT(first_name, ' ', last_name)) = LOWER($1)`,
        [director],
      );

      if (directorResult.rows.length === 0) {
        throw new AppError("Invalid director. Director not found.", 400);
      } else {
        directorId = directorResult.rows[0].id;
      }
    }

    // 2. Insert the movie and retrieve its generated ID.
    const result = await client.query(
      `INSERT INTO movies (
        title,
        release_year,
        rating,
        duration_minutes,
        language,
        country,
        director_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id;`,
      [
        title,
        release_year,
        rating,
        duration_minutes,
        language,
        country,
        directorId,
      ],
    );

    const movieId = result.rows[0].id;

    // 3. Find the genre ID using its name.
    const genreResult = await client.query(
      `SELECT id
       FROM genres
       WHERE name ILIKE $1`,
      [genre],
    );

    let genreId: string;

    if (genreResult.rows.length === 0) {
      throw new AppError("Invalid genre. Genre not found.", 400);
    } else {
      genreId = genreResult.rows[0].id;
    }

    // 4. Insert the movie/genre relationship.
    await client.query(
      `INSERT INTO movie_genres (movie_id, genre_id)
       VALUES ($1, $2)`,
      [movieId, genreId],
    );

    // 5. Retrieve the newly created movie.
    const newlyCreatedMovie = await fetchMovieById(movieId, client);
    // 6. Complete the transaction.
    await client.query("COMMIT");

    return newlyCreatedMovie;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
