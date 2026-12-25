import { Router } from "express";

// Route handlers for movie operations.
import { getAllMovies,
    getMovieById,
    getMovieByYear,
    getMovieByGenre,
    getMovieByRating,
    deleteMovie,
    createMovie,
    updateMovie,
    patchMovie } from "../controllers/movieController.js"; 
import { validateCreateMovie } from "../middleware/validateCreateMovie.js";
import { validatePatchMovie } from "../middleware/validatePatchMovie.js";
import { validateUpdateMovie } from "../middleware/validateUpdateMovie.js";
import { validateGetAllMovie} from "../middleware/validateGetAllMoviefields.js";
import { validateGetMovieByRating } from "../middleware/validateGetMovieByRating.js";
import { validateGetMovieByGenre } from "../middleware/validateGetMovieByGenre.js";
import { validateGetMovieByYear } from "../middleware/validategetMovieByYear.js";
import { validateGetMovieById } from "../middleware/validateGetMovieById.js";
// Create a router and map each HTTP method to its controller.
const router = Router(); 

// GET /api/movies - list all movies.
router.get("/", validateGetAllMovie, getAllMovies);

// GET /api/movies/:id - find one movie.
router.get("/:id", validateGetMovieById, getMovieById);

// GET /api/movies/year/:year - list movies by year.
router.get("/year/:year", validateGetMovieByYear, getMovieByYear);

// GET /api/movies/year/:genre - list movies by year.
router.get("/genre/:genre", validateGetMovieByGenre, getMovieByGenre);

// GET /api/movies/rating/rating: - list movies by year.
router.get("/ratings/:rating", validateGetMovieByRating, getMovieByRating);

// PUT /api/movies/:id - replace movie fields.
router.put("/:id", validateUpdateMovie,updateMovie); 

// PATCH /api/movies/:id - update supplied movie fields.
router.patch("/:id", validatePatchMovie,patchMovie);

// POST /api/movies - create a movie.
router.post("/", validateCreateMovie, createMovie);

// DELETE /api/movies/:id - remove a movie.
router.delete("/:id",deleteMovie); 

// Register this router under /api/movies.
export default router; 