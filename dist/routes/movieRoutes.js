import { Router } from "express";
// Route handlers for movie operations.
import { getAllMovies, getMovieById, getMovieByYear, getMovieByGenre, getMovieByRating, deleteMovieById, createMovie, updateMovie, patchMovie } from "../controllers/movieController.js";
import { validateMovie } from "../middleware/validateMovie.js";
// Create a router and map each HTTP method to its controller.
const router = Router();
// GET /api/movies - list all movies.
router.get("/", getAllMovies);
// GET /api/movies/:id - find one movie.
router.get("/:id", getMovieById);
// GET /api/movies/year/:id - list movies by year.
router.get("/year/:year", getMovieByYear);
// GET /api/movies/year/:id - list movies by year.
router.get("/genre/:genre", getMovieByGenre);
// GET /api/movies/year/:id - list movies by year.
router.get("/ratings/:rating", getMovieByRating);
// PUT /api/movies/:id - replace movie fields.
router.put("/:id", updateMovie);
// PATCH /api/movies/:id - update supplied movie fields.
router.patch("/:id", patchMovie);
// POST /api/movies - create a movie.
router.post("/", validateMovie, createMovie);
// DELETE /api/movies/:id - remove a movie.
router.delete("/:id", deleteMovieById);
// Register this router under /api/movies.
export default router;
