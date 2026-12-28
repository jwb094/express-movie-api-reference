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

describe("POST /api/movies", () => {
  it("Insert a collection of into DB", async () => {
    const movies = [
      {
        title: "The Silent Horizon",
        genre: "Action",
        release_year: 2020,
        rating: 7.8,
        duration_minutes: 128,
        language: "English",
        country: "United Kingdom",
      },
      {
        title: "Midnight Signal",
        genre: "Action",
        release_year: 2019,
        rating: 7.2,
        duration_minutes: 114,
        language: "English",
        country: "United States",
      },
      {
        title: "Glass Harbor",
        genre: "Action",
        release_year: 2021,
        rating: 8.1,
        duration_minutes: 136,
        language: "English",
        country: "United Kingdom",
      },
      {
        title: "Northern Lights Run",
        genre: "Action",
        release_year: 2018,
        rating: 7.5,
        duration_minutes: 121,
        language: "English",
        country: "Canada",
      },
      {
        title: "The Last Crossing",
        genre: "Action",
        release_year: 2022,
        rating: 8.3,
        duration_minutes: 143,
        language: "English",
        country: "United States",
      },
      {
        title: "City of Echoes",
        genre: "Action",
        release_year: 2022,
        year: 2017,
        rating: 7.0,
        duration_minutes: 109,
        language: "English",
        country: "United Kingdom",
      },
      {
        title: "A Faraway Storm",
        genre: "Action",
        release_year: 2023,
        rating: 8.0,
        duration_minutes: 132,
        language: "English",
        country: "Australia",
      },
      {
        title: "Signal to Shore",
        genre: "Action",
        release_year: 2016,
        rating: 7.4,
        duration_minutes: 117,
        language: "English",
        country: "United States",
      },
      {
        title: "The Open Road",
        genre: "Action",
        release_year: 2024,
        rating: 7.9,
        duration_minutes: 125,
        language: "English",
        country: "United Kingdom",
      },
      {
        title: "After the Blue Hour",
        genre: "Action",
        release_year: 2015,
        rating: 7.1,
        duration_minutes: 111,
        language: "English",
        country: "Canada",
      },
    ];

    for (const element of movies) {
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
      RETURNING id,title;`,
        [
          element.title,
          element.release_year,
          element.rating,
          element.duration_minutes,
          element.language,
          element.country,
          null,
        ],
      );

      expect(insertedMovie.rows[0].title).toBe(element.title);
    }
  });
});

describe("POST /api/movies", () => {
  it("get an movie by ID", async () => {
    const movieId = 75;
    const response = await request(app).get(`/api/movies/${movieId}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data));
    expect(response.body.data.title).toEqual("The Silent Horizon");
  });
});

describe("DELETE /api/movies", () => {
  it("Delete an movie record by ID", async () => {
    const movieId = 137;
    const response = await request(app).delete(`/api/movies/${movieId}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toEqual("Movie deleted successfully");
  });
});
// describe("GET movies by year", () => {
//   it("should return 200 and an array of movies from 2010", async () => {
//     const response = await request(app).get("api/movies/year/2010");
//     expect(response.status).toBe(200);
//     expect(Array.isArray(response.body.data)).toEqual([]);
//   });
// });
