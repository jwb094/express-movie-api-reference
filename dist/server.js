import express from "express";
import { requestLogger } from "./middleware/requestLogger.js";
import movieRoutes from "./routes/movieRoutes.js";
// Initialize app and server configuration.
const app = express();
const PORT = 3000;
// Parse JSON bodies for write requests; GET and HEAD requests should not need a body.
const jsonParser = express.json();
app.use((req, res, next) => {
    if (req.method === "GET" || req.method === "HEAD") {
        return next();
    }
    return jsonParser(req, res, next);
});
app.use(requestLogger);
// GET / - health check.
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Movie API is running!"
    });
});
// Mount movie routes.
app.use('/api/movies', movieRoutes);
// Start the server.
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
