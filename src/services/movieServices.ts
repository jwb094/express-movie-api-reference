import { pool } from "../config/database.js";
import type { PoolClient } from "pg";
import { AppError } from "../utils/AppError.js";

/**
 * Build SQL filter conditions and parameter values for movie queries.
 *
 * @param year - Optional release year to match exactly.
 * @param genre - Optional genre name to match case-insensitively.
 * @param minRating - Optional minimum rating to include.
 * @param search - Optional partial title or director name to match literally.
 * @returns The SQL WHERE clause and ordered parameter values.
 */
function buildMovieFilters(
  year: number | undefined,
  genre: string | undefined,
  minRating: number | undefined,
  search: string | undefined,
): { sql: string; values: unknown[] } {
  // Build conditions and values here.
  const conditions: string[] = [];
  const values: unknown[] = [];
  if (year !== undefined) {
    conditions.push(`m.release_year = $${values.length + 1}`);
    values.push(year);
  }

  if (genre !== undefined) {
    conditions.push(`
    EXISTS (
      SELECT 1
        FROM movie_genres filter_mg
        INNER JOIN genres filter_g
          ON filter_mg.genre_id = filter_g.id
        WHERE filter_mg.movie_id = m.id
          AND filter_g.name ILIKE $${values.length + 1}
    )
  `);
    values.push(genre);
  }
  if (minRating !== undefined) {
    conditions.push(`m.rating >= $${values.length + 1}`);
    values.push(minRating);
  }

  if (search !== undefined) {
    const escapedSearch = search.replace(/[!%_]/g, "!$&");
    conditions.push(`(
    m.title ILIKE $${values.length + 1} ESCAPE '!'
    OR CONCAT(d.first_name, ' ', d.last_name) ILIKE $${values.length + 1} ESCAPE '!'
  )`);

    values.push(`%${escapedSearch}%`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  return {
    sql: whereClause,
    values: values,
  };
}

/**
 * Create a new movie in PostgreSQL within a transaction.
 *
 * @param {string} title - Movie title.
 * @param {number} release_year - Release year.
 * @param {number|null} duration_minutes - Runtime in minutes.
 * @param {number|null} rating - Movie rating.
 * @param {string|null} language - Primary language.
 * @param {string|null} country - Country of production.
 * @param {string} genre - Genre name.
 * @param {string} [director] - Director full name.
 * @return {Promise<any>} The newly created movie row.
 */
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

/**
 * Retrieve a sorted page of movies from PostgreSQL.
 *
 * @param {number} pageNo - One-based page number to retrieve.
 * @param {number} limit - Maximum number of movies per page.
 * @param {string} sortBy - Movie column used to sort the results.
 * @param {string} orderBy - Sort direction, such as ASC or DESC.
 * @return {Promise<any[]>} Movie rows for the requested page.
 */
// Retrieve all movies from PostgreSQL.
export async function fetchAllMovies(
  pageNo: number,
  limit: number,
  sortBy: string,
  orderBy: string,
  year: number | undefined,
  genre: string | undefined,
  minRating: number | undefined,
  search: string | undefined,
) {
  // Calculate the number of rows to skip for the requested page.
  const offset = (pageNo - 1) * limit;
  const normalisedOrder = orderBy.toLowerCase();
  const allowedSortFields = [
    "title",
    "release_year",
    "rating",
    "id",
    "duration_minutes",
    "language",
    "country",
  ];

  const allowedSortOrders = ["asc", "desc"];

  if (!allowedSortFields.includes(sortBy)) {
    throw new AppError(
      `Invalid sort field. Allowed fields: ${allowedSortFields.join(", ")}`,
      400,
    );
  }

  if (!allowedSortOrders.includes(normalisedOrder)) {
    throw new AppError(
      `Invalid sort order. Allowed orders: ${allowedSortOrders.join(", ")}`,
      400,
    );
  }

  const whereClause = buildMovieFilters(year, genre, minRating, search);
  const orderByClause =
    sortBy !== "id"
      ? `m.${sortBy} ${normalisedOrder} NULLS LAST, m.id ASC`
      : `m.${sortBy} ${normalisedOrder} `;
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
    ${whereClause.sql}
    GROUP BY
      m.id,
      d.first_name,
      d.last_name
    ORDER BY ${orderByClause}
    LIMIT $${whereClause.values.length + 1}
    OFFSET $${whereClause.values.length + 2};
  `,
    [...whereClause.values, limit, offset],
  );
  return result.rows;
}

/**
 * Retrieve the total number of movies from PostgreSQL.
 *
 * @return {Promise<number>} The total movie count.
 */
export async function fetchTotalMovies(
  year: number | undefined,
  genre: string | undefined,
  minRating: number | undefined,
  search: string | undefined,
): Promise<number> {
  const whereClause = buildMovieFilters(year, genre, minRating, search);
  const result = await pool.query(
    `
    SELECT COUNT(*) 
    FROM movies m
    LEFT JOIN directors d ON m.director_id = d.id
    ${whereClause.sql};
    `,
    whereClause.values,
  );
  return Number(result.rows[0].count);
}

/**
 * Retrieve a single movie by ID from PostgreSQL.
 *
 * @param {number} movieId - The movie ID to look up.
 * @param {PoolClient} [client] - Optional transaction client.
 * @return {Promise<any>} The matching movie row or undefined.
 */
// Retrieve a single movie by ID from PostgreSQL.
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
      NULLIF(
  CONCAT_WS(' ', d.first_name, d.last_name),
  ''
) AS director,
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

/**
 * Retrieve all movies released in a given year from PostgreSQL.
 *
 * @param {number} year - The release year to filter by.
 * @return {Promise<any[]>} Array of matching movie rows.
 */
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

/**
 * Retrieve all movies matching a genre from PostgreSQL.
 *
 * @param {string} genre - The genre name to search (case-insensitive).
 * @return {Promise<any[]>} Array of matching movie rows.
 */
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

/**
 * Retrieve all movies with a rating at or above the threshold from PostgreSQL.
 *
 * @param {number} rating - The minimum rating.
 * @return {Promise<any[]>} Array of matching movie rows.
 */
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

/**
 * Update an existing movie in PostgreSQL within a transaction.
 *
 * @param {number} movieId - The movie ID to update.
 * @param {string} title - Movie title.
 * @param {number} release_year - Release year.
 * @param {number|null} duration_minutes - Runtime in minutes.
 * @param {number|null} rating - Movie rating.
 * @param {string|null} language - Primary language.
 * @param {string|null} country - Country of production.
 * @param {string} genre - Genre name.
 * @param {string} [director] - Director full name.
 * @return {Promise<any>} The updated movie row.
 */
export async function updateMovieInDatabase(
  movieId: number,
  title: string,
  release_year: number,
  duration_minutes: number | null,
  rating: number | null,
  language: string | null,
  country: string | null,
  genre: string,
  director?: string | null,
) {
  // TODO: 1. Open a database transaction.
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // TODO: 2. Verify that the movie exists.
    const existingMovie = await fetchMovieById(movieId, client);

    if (!existingMovie) {
      throw new AppError("Invalid movie. Movie not found.", 404);
    }

    //3. Find the director ID if a director was supplied.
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
      }
      directorId = directorResult.rows[0].id;
    }
    //  4. Update the movie record in the movies table.
    const updatedMovie = await client.query(
      `
  UPDATE movies
  SET
    title = $1,
    release_year = $2,
    rating = $3,
    duration_minutes = $4,
    language = $5,
    country = $6,
    director_id = $7,
      updated_at = CURRENT_TIMESTAMP
  WHERE id = $8;
  `,
      [
        title,
        release_year,
        rating,
        duration_minutes,
        language,
        country,
        directorId,
        movieId,
      ],
    );

    // 5. Get genre ID through name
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
    //  6. Replace the movie's genre relationship in movie_genres BY 1st DELETE then INSERT
    await client.query(
      `DELETE FROM movie_genres
      WHERE movie_id = $1;`,
      [movieId],
    );

    await client.query(
      `INSERT INTO movie_genres (movie_id, genre_id)
      VALUES ($1, $2);`,
      [movieId, genreId],
    );

    // 7. Retrieve the updated movie with fetchMovieById.
    const recentlyUpdatedMovie = await fetchMovieById(movieId, client);
    if (!recentlyUpdatedMovie) {
      throw new AppError("Movie not found after update.", 404);
    }
    // 8. Commit the transaction and return the updated movie.
    await client.query("COMMIT");
    return recentlyUpdatedMovie;
  } catch (error) {
    //9. Roll back the transaction and release the client on failure or completion.
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Apply the supplied movie field changes in a PostgreSQL transaction.
 *
 * @param {number} movieId - The ID of the movie to update.
 * @param {string|undefined} title - Updated movie title, if supplied.
 * @param {number|undefined} release_year - Updated release year, if supplied.
 * @param {number|undefined} duration_minutes - Updated runtime, if supplied.
 * @param {number|undefined} rating - Updated rating, if supplied.
 * @param {string|undefined} language - Updated language, if supplied.
 * @param {string|undefined} country - Updated country, if supplied.
 * @param {string|undefined} genre - Updated genre name, if supplied.
 * @param {string} [director] - Updated director's full name, if supplied.
 * @return {Promise<any>} The updated movie row.
 */
export async function patchMovieInDatabase(
  movieId: number,
  title: string | undefined,
  release_year: number | undefined,
  duration_minutes: number | undefined,
  rating: number | undefined,
  language: string | undefined,
  country: string | undefined,
  genre: string | undefined,
  director?: string,
) {
  // : 1. Open a database transaction.
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 2. Verify that the movie exists.
    const existingMovie = await fetchMovieById(movieId, client);

    if (!existingMovie) {
      throw new AppError("Invalid movie. Movie not found.", 404);
    }

    // 3. Dynamically build the UPDATE query based on the provided fields.
    const fields = [];
    const values = [];
    if (title !== undefined) {
      fields.push("title");
      values.push(title);
      // Add title to the UPDATE query
    }

    if (release_year !== undefined) {
      fields.push("release_year");
      values.push(release_year);
    }
    if (duration_minutes !== undefined) {
      fields.push("duration_minutes");
      values.push(duration_minutes);
    }

    if (rating !== undefined) {
      fields.push("rating");
      values.push(rating);
    }
    if (language !== undefined) {
      fields.push("language");
      values.push(language);
    }

    if (country !== undefined) {
      fields.push("country");
      values.push(country);
    }

    if (director !== undefined) {
      const directorResult = await client.query(
        `SELECT id
         FROM directors
         WHERE LOWER(CONCAT(first_name, ' ', last_name)) = LOWER($1)`,
        [director],
      );

      if (directorResult.rows.length === 0) {
        throw new AppError("Invalid director. Director not found.", 400);
      }

      fields.push("director_id");
      values.push(directorResult.rows[0].id);
    }

    if (fields.length === 0 && genre === undefined) {
      throw new AppError("No fields provided for update.", 400);
    }

    // 4. Dynamically build and execute the UPDATE query.
    if (fields.length > 0) {
      const assignments = fields
        .map((field, index) => `${field} = $${index + 1}`)
        .join(", ");
      const updateQuery = `UPDATE movies SET ${assignments} WHERE id = $${values.length + 1}`;

      await client.query(updateQuery, [...values, movieId]);
    }
    // 5. Replace the movie's genre relationship in movie_genres BY 1st DELETE then INSERT
    if (genre !== undefined) {
      const genreResult = await client.query(
        `SELECT id
         FROM genres
         WHERE name ILIKE $1`,
        [genre],
      );

      if (genreResult.rows.length === 0) {
        throw new AppError("Invalid genre. Genre not found.", 400);
      }

      const genreId = genreResult.rows[0].id;

      await client.query(
        `INSERT INTO movie_genres (movie_id, genre_id)
         VALUES ($1, $2)`,
        [movieId, genreId],
      );
    }

    // 6. Retrieve the patched movie with fetchMovieById.
    const recentlyPatchecUpdatedMovie = await fetchMovieById(movieId, client);
    if (!recentlyPatchecUpdatedMovie) {
      throw new AppError("Movie not found after update.", 404);
    }
    // 7. Commit the transaction and return the patched movie.
    await client.query("COMMIT");
    return recentlyPatchecUpdatedMovie;
  } catch (error) {
    // 8. Roll back the transaction and release the client on failure or completion.
    await client.query("ROLLBACK");
    throw error;
  } finally {
    // 9. Release the database client.
    client.release();
  }
}

/**
 * Delete a movie from PostgreSQL.
 *
 * @param {number} movieId - The ID of the movie to delete.
 * @return {Promise<void>} Resolves when the movie has been deleted.
 */
export async function deleteMovieInDatabase(movieId: number) {
  // : 1. Open a database transaction.
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 2. Verify that the movie exists.
    const existingMovie = await fetchMovieById(movieId, client);

    if (!existingMovie) {
      throw new AppError("Invalid movie. Movie not found.", 404);
    }
    // 3. Delete Movie Record
    await client.query(
      `
      DELETE FROM movies
      WHERE id = $1
    `,
      [movieId],
    );
    // 4
    await client.query("COMMIT");
  } catch (error) {
    // 5. Roll back the transaction and release the client on failure or completion.
    await client.query("ROLLBACK");
    throw error;
  } finally {
    // 6. Release the database client.
    client.release();
  }
}
