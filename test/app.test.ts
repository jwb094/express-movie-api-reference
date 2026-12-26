import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("GET /api-health-check", () => {
  it("should return 200 and a success message", async () => {
    const response = await request(app).get("/api-health-check");
    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Movie API is running!");
  });
});
