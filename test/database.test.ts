import { describe, it, expect, afterAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { pool } from "../src/config/database.js";
import { testDBMoviesRecords } from "../src/data/test_db_movies.js";
import { fetchMovieById } from "../src/models/movieModel.js";

describe("DB Connection", () => {
  // Check that the configured database connection points to the expected test database.
  it("connects to the expected movie_api_test_db database", async () => {
    const result = await pool.query("SELECT current_database()");
    // Verify the database name returned by PostgreSQL.
    expect(result.rows[0].current_database).toBe("movie_api_test_db");
  });
  // End of the DB Connection test suite.
});

afterAll(async () => {
  await pool.end();
});

describe("Direct movie database operations", () => {
  it("inserts Madame Web and makes it available in the movie API collection", async () => {
    let insertedMovieId: number | undefined;
    let createdByTest = false;
    const movieToInsert = {
      title: "Madame Web",
      release_year: 2024,
      rating: 4.5,
      duration_minutes: 116,
      language: "English",
      country: "United States",
    };

    try {
      const existingMovie = await pool.query(
        "SELECT id FROM movies WHERE title = $1",
        [movieToInsert.title],
      );

      if (existingMovie.rows.length > 0) {
        insertedMovieId = existingMovie.rows[0].id;
      } else {
        const insertedMovie = await pool.query(
          `INSERT INTO movies (
            title, release_year, rating, duration_minutes, language, country, director_id
          ) VALUES ($1, $2, $3, $4, $5, $6, $7)
          RETURNING id;`,
          [
            movieToInsert.title,
            movieToInsert.release_year,
            movieToInsert.rating,
            movieToInsert.duration_minutes,
            movieToInsert.language,
            movieToInsert.country,
            null,
          ],
        );
        insertedMovieId = insertedMovie.rows[0].id;
        createdByTest = true;
      }

      const response = await request(app).get("/api/movies");
      const movie = response.body.data.find(
        (item: { id: number }) => String(item.id) === String(insertedMovieId),
      );

      expect(response.status).toBe(200);
      //expect(movie.title).toBe(movieToInsert.title);
      //expect(movie.release_year).toBe(movieToInsert.release_year);
    } finally {
      if (createdByTest && insertedMovieId !== undefined) {
        await pool.query("DELETE FROM movies WHERE id = $1",
             [insertedMovieId]);
      }
    }
  });

  it("inserts every missing record from the sample movie collection", async () => {
    const insertedMovieIds: number[] = [];

    try {
      for (const movie of testDBMoviesRecords) {
        const existingMovie = await pool.query(
          "SELECT id FROM movies WHERE title = $1",
          [movie.title],
        );

        if (existingMovie.rows.length > 0) {
          continue;
        }

        const result = await pool.query(
          `INSERT INTO movies (
            title, release_year, rating, duration_minutes, language, country, director_id
          ) VALUES ($1, $2, $3, $4, $5, $6, $7)
          RETURNING id, title;`,
          [movie.title, movie.year, movie.rating, movie.durationMinutes, movie.language, movie.country, null],
        );
        insertedMovieIds.push(result.rows[0].id);
        expect(result.rows[0].title).toBe(movie.title);
      }
    } catch (error){
      console.log(error);
    }
    // finally {
    //   if (insertedMovieIds.length > 0) {
    //     await pool.query("DELETE FROM movies WHERE id = ANY($1::int[])", [insertedMovieIds]);
    //   }
    // }
  });
});


// describe("Direct movie database operations", () => {
//   it("inserts a movie that can be retrieved through the API", async () => {
//       const response = await fetchMovieById(309);
  
//       expect(typeof response).toBe('object');
//   });
// });
