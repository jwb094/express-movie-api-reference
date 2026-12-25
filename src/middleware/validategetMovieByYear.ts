import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError.js";

export function validateGetMovieByYear(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const year = Number(req.params.year);

  if (!Number.isInteger(year) || year < 1) {
    return next(new AppError("Please provide a valid year YY", 400));
  }

  return next();
}
