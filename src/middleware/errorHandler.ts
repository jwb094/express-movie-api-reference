import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError.js";

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  // Log the error for server-side debugging.
  console.error(err);

  // Handle expected application errors.
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      status: err.statusCode,
      message: err.message,
    });
  }


  // Handle unexpected errors.
  return res.status(500).json({
    success: false,
    status: 500,
    message: "Internal Server Error",
  });
}
