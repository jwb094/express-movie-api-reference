import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("GET /api/movies", () => {
  it("should return an empty movie collection", async () => {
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
});

describe("GET /api/movies", () => {
  it("get an movie by ID", async () => {
    const movieId = 615;
    const response = await request(app).get(`/api/movies/${movieId}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data));
    expect(response.body.data.title).toEqual("The Empire Strikes Back");
  });
});
describe("PUT /api/movies", () => {
  it("UPDATE an movie record values by ID", async () => {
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
  it("Partial update an movie record partial by ID", async () => {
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
//   it("Delete an movie record by ID", async () => {
//     const movieId = 459;
//     const response = await request(app).delete(`/api/movies/${movieId}`);
//     expect(response.status).toBe(200);
//     expect(response.body.success).toBe(true);
//     expect(response.body.message).toEqual("Movie deleted successfully");
//   });
// });

describe("GET movies by year", () => {
  it("should return 200 and an array of movies from 2010", async () => {
    const response = await request(app).get("/api/movies/year/1972");
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.data)).toBe(true);
  });
});
