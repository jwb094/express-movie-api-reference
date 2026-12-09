import "dotenv/config";
import express from "express";
import { requestLogger } from "./middleware/requestLogger.js";
import { errorHandler } from "./middleware/errorHandler.js";
import movieRoutes from "./routes/movieRoutes.js";
import { AppError } from "./utils/AppError.js";


const app = express();
const PORT = Number(process.env.PORT) || 3000;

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

// Register movie routes.
app.use("/api/movies", movieRoutes);

// Handle requests that do not match a route.
app.use((_req, _res, next) => {
  const error = new AppError("Route not found", 404);
  next(error);
});

// Temporary route for testing error handling.
// app.get("/api/test-error", (req, res) => {
//   throw new Error("Something unexpected happened");
// });

// Centralised error handling — keep this last.
app.use(errorHandler);

// Start the server.
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});