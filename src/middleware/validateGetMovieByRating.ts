import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError.js";

export function validateGetMovieByRating(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const rating = Number(req.params.rating);

  if (!Number.isFinite(rating) || rating < 0 || rating > 10) {
    return next(new AppError("Please provide a rating between 0 and 10", 400));
  }

  return next();
}
