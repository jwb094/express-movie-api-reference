import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { pool } from "../src/config/database.js";
describe("GET /api/movies", () => {
  it("should return an empty movie collection", async () => {
    const response = await request(app).get("/api/movies");

    // Confirm the endpoint responds successfully.
    expect(response.status).toBe(200);
    // Confirm the response marks the request as successful.
    expect(response.body.success).toBe(true);
    // Confirm there are no movies in the collection.
    expect(response.body.data).toEqual([]);
    // Confirm the reported movie count is zero.
    expect(response.body.total).toBe(0);
    // Confirm there are no pages when the collection is empty.
    expect(response.body.totalPages).toBe(0);
  });
  // End of the GET /api/movies test suite.
  it("should insert a new record and find it using its ID", async () => {
    let insertedMovieID: number | undefined;
    try {
      const movieRecordToInsert = {
        title: "Assessment Test Movie",
        release_year: 2024,
        rating: 8.5,
        duration_minutes: 120,
        language: "English",
        country: "United Kingdom",
      };
      const insertedMovie = await pool.query(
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
          movieRecordToInsert.title,
          movieRecordToInsert.release_year,
          movieRecordToInsert.rating,
          movieRecordToInsert.duration_minutes,
          movieRecordToInsert.language,
          movieRecordToInsert.country,
          null,
        ],
      );

      // Keep the ID returned by the insert for the later lookup.
      insertedMovieID = insertedMovie.rows[0].id;

      // Fetch the movie collection after inserting the test movie.
      const response = await request(app).get("/api/movies");

      // Find the inserted movie by its database ID.
      const movie = response.body.data.find(
        (item: { id: number }) => String(item.id) === String(insertedMovieID),
      );

      // Verify the collection request succeeded.
      expect(response.status).toBe(200);
      expect(movie.title).toEqual(movieRecordToInsert.title);
      // Verify the returned movie has the expected release year.
      expect(movie.release_year).toEqual(movieRecordToInsert.release_year);
    } finally {
      // Remove the inserted test movie to leave the database clean.
      if (insertedMovieID !== undefined) {
        const deleteRecord = await pool.query(
          "DELETE FROM movies WHERE id = $1",
          [insertedMovieID],
        );

        expect(deleteRecord.rows).toEqual([]);
      }
    }
  });
});
