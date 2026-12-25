import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError.js";

export function validateGetMovieById(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const movieId = Number(req.params.id);

  if (!Number.isInteger(movieId) || movieId < 1) {
    return next(
      new AppError("Please provide a valid positive integer ID", 400),
    );
  }

  return next();
}
