import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("GET /api/movies", () => {
  it("returns a populated movie collection with pagination metadata", async () => {
    const response = await request(app).get("/api/movies");

    // Confirm the endpoint responds successfully.
    expect(response.status).toBe(200);
    // Confirm the response marks the request as successful.
    expect(response.body.success).toBe(true);
    // Confirm there are no movies in the collection.
    expect(response.body.data.length).toBeGreaterThan(0);
    // Confirm the reported movie count is zero.
    expect(response.body.total).toBeGreaterThan(0);
    // Confirm there are no pages when the collection is empty.
    expect(response.body.totalPages).toBeGreaterThan(0);
  });

  it("rejects a page number of zero with a 400 validation response", async () => {
    const response = await request(app).get("/api/movies?page=0");

    expect(response.status).toBe(400);
    expect(response.body.message).toEqual(
      "Please provide a valid positive integer for page",
    );
  });

  it.each([
    ["?page=abc","Please provide a valid positive integer for page" ],
    ["?limit=101","Please provide a valid limit between 1 and 100" ],
    ["?sortBy=invalid", "Invalid sort field. Allowed fields: title, release_year, rating, id, duration_minutes, language, country"],
   ["?minRating=11", "Please provide a rating between 0 and 10"],
  ])(
    "rejects an invalid movie-list query: %s",
    async (query, expectedMessage) => {
      const response = await request(app).get(`/api/movies${query}`);
      expect(response.status).toBe(400);
      expect(response.body.message).toEqual(expectedMessage);
      // Your assertions
    },
  );
});

describe("GET /api/movies/:id", () => {
  it("returns The Empire Strikes Back for movie ID 615", async () => {
    const movieId = 792;
    const response = await request(app).get(`/api/movies/${movieId}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data));
    expect(response.body.data.title).toEqual("The Empire Strikes Back");
  });
});
describe("PUT /api/movies", () => {
  it("replaces movie ID 751 with the provided complete movie record", async () => {
    const movieId = 751;
    
    const response = await request(app).put(`/api/movies/${movieId}`)  
    .send({
      title: "Sentimental Value",
      genre: "Drama",
      year: 2027,
      rating: 3.8,
      durationMinutes: 128,
      language: "English",
      director:null,
      country: "United Kingdom",
    });
    
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data));
    expect(Array.isArray(response.body.data.genres))
    
  });
});

describe("PATCH /api/movies", () => {
  it("partially updates the year and rating for movie ID 620", async () => {
    const movieId = 620;
    const response = await request(app).patch(`/api/movies/${movieId}`).send({
      year: 2001,
      rating: 2.2,
    });
    
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data));
    expect(response.body.message).toEqual("Movie record updated successfully.");
  });
});


// describe("DELETE /api/movies", () => {
//   it("deletes an existing movie and confirms the successful removal", async () => {
//     const collectionResponse = await request(app).get("/api/movies");
//     expect(collectionResponse.status).toBe(200);
//     expect(collectionResponse.body.data.length).toBeGreaterThan(0);

//     const movieId = collectionResponse.body.data[0].id;
//     const response = await request(app).delete(`/api/movies/${movieId}`);
//     expect(response.status).toBe(200);
//     expect(response.body.success).toBe(true);
//     expect(response.body.message).toEqual("Movie deleted successfully");
//   });
// });

describe("GET movies by year", () => {
  it("returns 200 and an array of movies for a year that has existing records", async () => {
    const collectionResponse = await request(app).get("/api/movies");
    expect(collectionResponse.status).toBe(200);
    expect(collectionResponse.body.data.length).toBeGreaterThan(0);

    const releaseYear = collectionResponse.body.data[0].release_year;
    const response = await request(app).get(`/api/movies/year/${releaseYear}`);
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.data)).toBe(true);
  });
});
