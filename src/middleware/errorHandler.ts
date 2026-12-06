
import type { Request, Response, NextFunction } from "express";

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  // Log the error for server-side debugging, then return a generic response.
  console.error(err);

  return res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
}
