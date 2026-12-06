import express from "express";
import { requestLogger } from "./middleware/requestLogger.js";
import { errorHandler } from "./middleware/errorHandler.js";
import movieRoutes from "./routes/movieRoutes.js";

// Initialize app and server configuration.
const app = express(); 
const PORT = 3000; 


// Parse incoming JSON.
app.use(express.json());

// Log incoming requests.
app.use(requestLogger);

// Register routes.
app.use("/api/movies", movieRoutes);



// GET / - health check.
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Movie API is running!"
    });
});

// Mount movie routes.
app.use('/api/movies',movieRoutes); 


app.get("/api/test-error", (req, res, next) => {
  const error = new Error("This is a test error");

  next(error);
});

// Centralised error handling — keep this last.
app.use(errorHandler);

// Start the server.
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
