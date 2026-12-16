import express from "express";
import { NODE_ENV, PORT } from "./config/env.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { errorHandler } from "./middleware/errorHandler.js";
import movieRoutes from "./routes/movieRoutes.js";
import { AppError } from "./utils/AppError.js";
import { connectDatabase } from "./config/database.js";

const app = express();

console.log(`Current environment: ${NODE_ENV}`);

// Parse incoming JSON.
app.use(express.json());

// Log incoming requests.
app.use(requestLogger);

// Health check.
// app.get("/", (req, res) => {
//   res.status(200).json({
//     message: "Movie API is running!",
//   });
// });

// Temporary route for testing error handling.
// app.get("/api/test-error", (_req, _res) => {
//   throw new Error("Something unexpected happened");
// });

// Register movie routes.
app.use("/api/movies", movieRoutes);


// Handle requests that do not match a route.
app.use((_req, _res, next) => {
  const error = new AppError("Route not found", 404);
  next(error);
});


// Centralised error handling — keep this last.
app.use(errorHandler);


// Start the application after connecting to PostgreSQL.
async function startServer(): Promise<void> {
  await connectDatabase();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();