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
    req.query.minRating !== undefined
      ? Number(req.query.minRating)
      : undefined;
  const search =
    typeof req.query.title === "string" ? req.query.title.trim() : undefined;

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

  if (req.query.title !== undefined && typeof req.query.title !== "string") {
    return next(new AppError("Title must be a valid string", 400));
  }

  if (req.query.title !== undefined && !search) {
    return next(new AppError("Please provide a valid movie title", 400));
  }

  if (
    minRating !== undefined &&
    (!Number.isFinite(minRating) || minRating < 0 || minRating > 10)
  ) {
    return next(new AppError("Please provide a rating between 0 and 10", 400));
  }

  return next();
}
