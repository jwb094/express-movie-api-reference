import { afterEach, describe, expect, it, vi } from "vitest";
// Import Vitest utilities for cleanup, test grouping, assertions, mocks, and environment variables.
import type { NextFunction, Request, Response } from "express";
// Import Express types for the request, response, and next-function middleware arguments.
import { errorHandler } from "../src/middleware/errorHandler.js";
// Import the error handler middleware that this test file exercises.

function createMocks() {
  // Create a reusable function that builds mock Express middleware arguments.
  const res = {
    // Start building a mock response object.
    status: vi.fn().mockReturnThis(),
    // Mock status() and return the response object to allow chaining.
    json: vi.fn().mockReturnThis(),
    // Mock json() and return the response object to allow chaining.
  } as unknown as Response;
  // Type the mock response as an Express Response.
  const req = {} as Request;
  // Create an empty mock request object.
  const next = vi.fn() as unknown as NextFunction;
  // Create a mock next function.

  return { res, req, next };
  // Return the mocks for use in a test.
}

// Group all tests related to the error handler.
describe("errorHandler", () => {
  // Run cleanup after every test in this describe block.
  afterEach(() => {
    // Restore spies and mock implementations.
    vi.restoreAllMocks();
    // Remove environment variables created with vi.stubEnv().
    vi.unstubAllEnvs();
  });

  // Define a test for detailed error responses during development.
  it("returns a generic error message in production mode", () => {
    // Set NODE_ENV to production for this test.
    vi.stubEnv("NODE_ENV", "production");

    // Replace console.error so test output does not show the logged error.
    vi.spyOn(console, "error").mockImplementation(() => {});

    // Create fresh mock request, response, and next arguments.
    const { res, req, next } = createMocks();

    // Call the error handler with an unexpected Error.
    errorHandler(new Error("Database connection failed"), req, res, next);

    // Verify that the response status is set to 500.
    expect(res.status).toHaveBeenCalledWith(500);

    // Verify that json() receives the complete expected response body.
    expect(res.json).toHaveBeenCalledWith({
      // Confirm that the response indicates failure.
      success: false,
      // Confirm that the JSON status is 500.
      status: 500,
      // Confirm that development mode exposes the original error message.
      message: "Internal Server Error",
    });
  });

  // Define a test for detailed error responses during development.
  it("returns a generic error message in development mode", () => {
    // Set NODE_ENV to development for this test.
    vi.stubEnv("NODE_ENV", "development");

    // Replace console.error so test output does not show the logged error.
    vi.spyOn(console, "error").mockImplementation(() => {});

    // Create fresh mock request, response, and next arguments.
    const { res, req, next } = createMocks();

    // Call the error handler with an unexpected Error.
    errorHandler(new Error("Database connection failed"), req, res, next);

    // Verify that the response status is set to 500.
    expect(res.status).toHaveBeenCalledWith(500);

    // Verify that json() receives the complete expected response body.
    expect(res.json).toHaveBeenCalledWith({
      // Confirm that the response indicates failure.
      success: false,
      // Confirm that the JSON status is 500.
      status: 500,
      // Confirm that development mode exposes the original error message.
      message: "Database connection failed",
    });
  });
});
