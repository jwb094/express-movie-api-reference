import { describe, it, expect, afterAll } from "vitest";
import { pool } from "../src/config/database.js";
import dotenv from "dotenv";
dotenv.config({ path: ".env.test" });




describe("DB Connection", () => {
  // Check that the configured database connection points to the expected test database.
  it("should return DB Name", async () => {
    const result = await pool.query("SELECT current_database()");
    // Verify the database name returned by PostgreSQL.
    expect(result.rows[0].current_database).toBe("movie_api_test_db");
    afterAll(async () => {
      // Intended to close the connection pool after the test suite finishes.
      await pool.end();
    });
  });
  // End of the DB Connection test suite.
});
