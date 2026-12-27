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
    expect(response.body.data).toEqual([]);
    // Confirm the reported movie count is zero.
    expect(response.body.total).toBe(0);
    // Confirm there are no pages when the collection is empty.
    expect(response.body.totalPages).toBe(0);
  });
  // End of the GET /api/movies test suite.
});
