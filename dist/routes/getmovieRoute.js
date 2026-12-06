import { Router } from "express";
import { getMovie } from "../controllers/movieController.js";
const router = Router();
// Forward GET requests at the movie API base path to the collection controller.
router.get("/movies/:id", getMovie);
export default router;
