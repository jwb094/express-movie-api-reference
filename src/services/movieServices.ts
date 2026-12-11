import { pool } from "../config/database.js";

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
export async function fetchMovieById  (movieId: number) {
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
      WHERE m.id = $1
    GROUP BY
      m.id,
      d.first_name,
      d.last_name
    ORDER BY m.id;
  `,
    [movieId],);
 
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
      WHERE g.name ILIKE $1
    GROUP BY
      m.id,
      d.first_name,
      d.last_name
    ORDER BY m.id;
    `,
    [genre],);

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