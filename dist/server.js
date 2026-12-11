import "dotenv/config";
import express from "express";
import { requestLogger } from "./middleware/requestLogger.js";
import { errorHandler } from "./middleware/errorHandler.js";
import movieRoutes from "./routes/movieRoutes.js";
import { AppError } from "./utils/AppError.js";
const app = express();
// Parse the configured port or use the default.
const port = Number(process.env.PORT ?? 3000);
// Report invalid port configuration.
if (!Number.isNaN(port)
    || port < 1 || port > 65535) {
    console.error("Invalid PORT configuration setting");
    process.exit(1);
}
const PORT = port;
const allowedEnvironments = [
    "development",
    "production",
    "test",
];
const appEnvironment = process.env.NODE_ENV;
const result = allowedEnvironments.includes(appEnvironment ?? "");
if (!result) {
    console.error("Invalid App Environment");
}
const NODE_ENV = process.env.NODE_ENV;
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
// Register movie routes.
app.use("/api/movies", movieRoutes);
// Temporary route for testing error handling.
// app.get("/api/test-error", (_req, _res) => {
//   throw new Error("Something unexpected happened");
// });
// Handle requests that do not match a route.
app.use((_req, _res, next) => {
    const error = new AppError("Route not found", 404);
    next(error);
});
// Centralised error handling — keep this last.
app.use(errorHandler);
// Start the server.
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
