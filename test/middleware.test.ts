import { describe, expect, it, vi } from "vitest";
import type { NextFunction, Request, Response } from "express";
import { validateCreateMovie } from "../src/middleware/validateCreateMovie.js";
import { validateGetAllMovie } from "../src/middleware/validateGetAllMoviefields.js";
import { validateGetMovieByRating } from "../src/middleware/validateGetMovieByRating.js";
import { validateGetMovieByYear } from "../src/middleware/validategetMovieByYear.js";

// Exercise the middleware directly with lightweight Express request/response mocks.
describe("movie validation middleware", () => {
  it("allows a valid create-movie payload to continue to the next middleware", () => {
    const req = {
      body: {
        title: "Example Movie",
        genre: "Drama",
        year: 2020,
      },
    } as Request;
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as Response;
    const next = vi.fn() as unknown as NextFunction;

    // A valid payload continues through the middleware chain without sending a response.
    validateCreateMovie(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(res.status).not.toHaveBeenCalled();
  });

  it("rejects an empty movie title and returns a 400 response", () => {
    const req = { body: { title: "", genre: "Drama", year: 2020 } } as Request;
    
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as Response;
    const next = vi.fn() as unknown as NextFunction;

    // Invalid create payloads receive a 400 response and do not reach the next handler.
    validateCreateMovie(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Title must be a non-empty string",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("allows valid pagination and sorting parameters to continue", () => {
    const req = { query: { page: "1", limit: "10", sortBy: "title" } } as unknown as Request;
    const next = vi.fn();

    // Valid query parameters continue without an error argument.
    validateGetAllMovie(req, {} as Response, next as unknown as NextFunction);

    expect(next).toHaveBeenCalledOnce();
    expect(next).toHaveBeenCalledWith();
  });

  it("rejects a movie-list limit above 100", () => {
    const req = { query: { limit: "101" } } as unknown as Request;
    const next = vi.fn();

    // GET validation errors are forwarded to Express's error handler.
    validateGetAllMovie(req, {} as Response, next as unknown as NextFunction);

    expect(next).toHaveBeenCalledOnce();
    expect(next.mock.calls[0][0]).toMatchObject({
      message: "Please provide a valid limit between 1 and 100",
      statusCode: 400,
    });
  });

  it("rejects a rating above the supported range", () => {
    const req = { params: { rating: "11" } } as unknown as Request;
    const next = vi.fn();

    // Ratings above the supported 0-10 range are forwarded as validation errors.
    validateGetMovieByRating(req, {} as Response, next as unknown as NextFunction);

    expect(next).toHaveBeenCalledOnce();
    expect(next.mock.calls[0][0]).toMatchObject({
      message: "Please provide a rating between 0 and 10",
      statusCode: 400,
    });
  });

  it("rejects a non-numeric movie year", () => {
    const req = { params: { year: "not-a-year" } } as unknown as Request;
    const next = vi.fn();

    // A non-numeric year is rejected before the request reaches the route handler.
    validateGetMovieByYear(req, {} as Response, next as unknown as NextFunction);

    expect(next).toHaveBeenCalledOnce();
    expect(next.mock.calls[0][0]).toMatchObject({
      message: "Please provide a valid year YY",
      statusCode: 400,
    });
  });
});
