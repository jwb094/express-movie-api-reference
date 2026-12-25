import express from "express";
import { requestLogger } from "./middleware/requestLogger.js";
import { errorHandler } from "./middleware/errorHandler.js";
import movieRoutes from "./routes/movieRoutes.js";
import { AppError } from "./utils/AppError.js";

const app = express();

app.use(express.json());
app.use(requestLogger);

//Health check.
app.get("/api-health-check", (_req, res) => {
  res.status(200).json({
    message: "Movie API is running!",
  });
});

// Temporary route for testing error handling.
// app.get("/api/test-error", (_req, _res) => {
//   throw new Error("Something unexpected happened");
// });


app.use("/api/movies", movieRoutes);

app.use((_req, _res, next) => {
  next(new AppError("Route not found", 404));
});

app.use(errorHandler);

export default app;
