import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError.js";

const allowedSortFields = [
  "title",
  "release_year",
  "rating",
  "id",
  "duration_minutes",
  "language",
  "country",
];
const allowedSortOrders = ["asc", "desc"];

export function validateGetAllMovie(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  const sortByQuery = req.query.sortBy;
  const orderByQuery = req.query.order;
  const sortBy = typeof sortByQuery === "string" ? sortByQuery : "id";
  const orderBy =
    typeof orderByQuery === "string" ? orderByQuery.toLowerCase() : "asc";
  const year =
    req.query.year !== undefined ? Number(req.query.year) : undefined;
  const genre =
    typeof req.query.genre === "string" ? req.query.genre.trim() : undefined;
  const minRating =
    req.query.minRating !== undefined ? Number(req.query.minRating) : undefined;
  const search =
    typeof req.query.title === "string" ? req.query.title.trim() : undefined;

  const startYearQuery = req.query.startYear;
  const endYearQuery = req.query.endYear;

  const startYear =
    typeof startYearQuery === "string" ? Number(startYearQuery) : undefined;

  const endYear =
    typeof endYearQuery === "string" ? Number(endYearQuery) : undefined;

  const startLetter =
    typeof req.query.startLetter === "string"
      ? req.query.startLetter.trim().toUpperCase()
      : undefined;
  const endLetter =
    typeof req.query.endLetter === "string"
      ? req.query.endLetter.trim().toUpperCase()
      : undefined;

  // Validate pagination parameters first.
  if (!Number.isInteger(page) || page < 1) {
    return next(
      new AppError("Please provide a valid positive integer for page", 400),
    );
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    return next(
      new AppError("Please provide a valid limit between 1 and 100", 400),
    );
  }

  // Validate sorting parameters.
  if (
    sortByQuery !== undefined &&
    (typeof sortByQuery !== "string" || !allowedSortFields.includes(sortBy))
  ) {
    return next(
      new AppError(
        `Invalid sort field. Allowed fields: ${allowedSortFields.join(", ")}`,
        400,
      ),
    );
  }

  if (
    orderByQuery !== undefined &&
    (typeof orderByQuery !== "string" || !allowedSortOrders.includes(orderBy))
  ) {
    return next(
      new AppError(
        `Invalid sort order. Allowed orders: ${allowedSortOrders.join(", ")}`,
        400,
      ),
    );
  }

  // Validate the single-year filter.
  if (year !== undefined && (!Number.isInteger(year) || year < 1)) {
    return next(
      new AppError("Please provide a valid positive integer for year", 400),
    );
  }

  if (req.query.genre !== undefined && (!genre || !genre.length)) {
    return next(new AppError("Please provide a valid genre", 400));
  }

  if (req.query.genre !== undefined && typeof req.query.genre !== "string") {
    return next(new AppError("Genre must be a valid string", 400));
  }

  if (
    minRating !== undefined &&
    (!Number.isFinite(minRating) || minRating < 0 || minRating > 10)
  ) {
    return next(new AppError("Please provide a rating between 0 and 10", 400));
  }

  if (req.query.title !== undefined && typeof req.query.title !== "string") {
    return next(new AppError("Title must be a valid string", 400));
  }

  if (req.query.title !== undefined && !search) {
    return next(new AppError("Please provide a valid movie title", 400));
  }

  // Validate the start/end year range.
  if (
    (startYearQuery !== undefined && typeof startYearQuery !== "string") ||
    (endYearQuery !== undefined && typeof endYearQuery !== "string")
  ) {
    return next(new AppError("Year parameters must be valid strings", 400));
  }

  if ((startYear === undefined) !== (endYear === undefined)) {
    return next(
      new AppError(
        "Please provide a valid positive integer for start and End Year fields",
        400,
      ),
    );
  }

  // Ensure the range starts no later than it ends.
  if (startYear !== undefined && endYear !== undefined && startYear > endYear) {
    return next(
      new AppError("Start year must be less than or equal to end year", 400),
    );
  }

  // Require startYear to be within the supported range.
  if (
    startYear !== undefined &&
    (!Number.isInteger(startYear) || startYear < 1888 || startYear > 2100)
  ) {
    return next(
      new AppError(
        "Please provide a valid positive integer for startYear",
        400,
      ),
    );
  }

  // Require endYear to be within the supported range.
  if (
    endYear !== undefined &&
    (!Number.isInteger(endYear) || endYear < 1888 || endYear > 2100)
  ) {
    return next(
      new AppError("Please provide a valid positive integer for endYear", 400),
    );
  }

  // Validate the start/end letter range.
  // Both letters must be provided together.
  if (
    (req.query.startLetter === undefined) !==
    (req.query.endLetter === undefined)
  ) {
    return next(
      new AppError(
        "Both startLetter and endLetter must be single letters from A to Z",
        400,
      ),
    );
  }

  // Each value must be a single letter from A to Z.
  if (
    (startLetter !== undefined && !/^[A-Z]$/.test(startLetter)) ||
    (endLetter !== undefined && !/^[A-Z]$/.test(endLetter))
  ) {
    return next(
      new AppError(
        "Both startLetter and endLetter must be single letters from A to Z",
        400,
      ),
    );
  }

  // Ensure the alphabetical range is in ascending order.
  if (
    startLetter !== undefined &&
    endLetter !== undefined &&
    startLetter > endLetter
  ) {
    return next(new AppError("Start letter cannot come after end letter", 400));
  }

  // Reject non-string letter parameters.
  if (
    (req.query.startLetter !== undefined &&
      typeof req.query.startLetter !== "string") ||
    (req.query.endLetter !== undefined &&
      typeof req.query.endLetter !== "string")
  ) {
    return next(new AppError("Letter parameters must be valid strings", 400));
  }

  return next();
}
