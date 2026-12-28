import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("GET /api-health-check", () => {
  it("returns 200 and confirms that the Movie API is running", async () => {
    const response = await request(app).get("/api-health-check");
    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Movie API is running!");
  });
});
