import type { Request, Response, NextFunction } from "express";

// Log each incoming request, then pass control to the next middleware.
export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction
) {
  // 1. Record the HTTP method and requested URL.
  console.log(`${req.method} ${req.originalUrl}`);

  // 2. Continue through the middleware chain.
  next();
}