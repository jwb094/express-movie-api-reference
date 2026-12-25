import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError.js";

export function validateGetMovieByGenre(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const genre = String(req.params.genre).trim();
  
  if (!genre || genre === undefined || genre === "") {
    return next(new AppError("Please provide a valid genre GENRE", 400));
  }

  return next();
}
