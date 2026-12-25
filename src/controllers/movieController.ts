import { type Request, type Response } from "express";
import { AppError } from "../utils/AppError.js";
import {
  fetchAllMovies,
  fetchMovieById,
  fetchMovieByYear,
  fetchMovieByGenre,
  fetchMovieByRating,
  createMovieInDatabase,
  updateMovieInDatabase,
  patchMovieInDatabase,
  deleteMovieInDatabase,
  fetchTotalMovies,
} from "../services/movieServices.js";
// POST /api/movies - generate an ID and add a new movie.
export async function createMovie(req: Request, res: Response) {
  // 1. Read movie fields from the validated request body.
  const title = req.body.title.trim();

  const genre = req.body.genre.trim();

  const director =
    typeof req.body.director === "string"
      ? req.body.director.trim()
      : undefined;

  const year = req.body.year;

  const rating = req.body.rating ?? null;

  const duration_minutes = req.body.durationMinutes ?? null;

  const country =
    typeof req.body.country === "string" ? req.body.country.trim() : null;

  const language =
    typeof req.body.language === "string" ? req.body.language.trim() : null;

  // 2
  const newMovie = await createMovieInDatabase(
    title,
    year,
    duration_minutes,
    rating,
    language,
    country,
    genre,
    director,
  );

  // 3 Return the newly created movie.
  return res.status(201).json({
    success: true,
    message: "New Movie has been created",
    data: newMovie,
  });
}

// GET /api/movies - return the current movie collection and record count.
export async function getAllMovies(req: Request, res: Response) {
  // Extract pagination and sorting parameters.
  const page: number = Number(req.query.page ?? 1);
  const limit: number = Number(req.query.limit ?? 10);
  const sortByQuery = req.query.sortBy;
  const orderByQuery = req.query.order;

  // Extract optional filters.
  const year =
    req.query.year !== undefined ? Number(req.query.year) : undefined;

  const genre =
    typeof req.query.genre === "string" ? req.query.genre.trim() : undefined;

  const minRating =
    req.query.minRating !== undefined ? Number(req.query.minRating) : undefined;

  const search =
    typeof req.query.title === "string" ? req.query.title.trim() : undefined;

  // Apply defaults and normalise sorting direction.
  const sortBy = typeof sortByQuery === "string" ? sortByQuery : "id";

  const orderBy =
    typeof orderByQuery === "string" ? orderByQuery.toLowerCase() : "asc";

  const startYear =
    req.query.startYear !== undefined ? Number(req.query.startYear) : undefined;

  const endYear =
    req.query.endYear !== undefined ? Number(req.query.endYear) : undefined;

  const startLetter =
    typeof req.query.startLetter === "string"
      ? req.query.startLetter.trim().toUpperCase()
      : undefined;

  const endLetter =
    typeof req.query.endLetter === "string"
      ? req.query.endLetter.trim().toUpperCase()
      : undefined;

  // Fetch movies from the database and count them.
  const movies = await fetchAllMovies(
    page,
    limit,
    sortBy,
    orderBy,
    year,
    genre,
    minRating,
    search,
    startYear,
    endYear,
    startLetter,
    endLetter,
  );
  const totalMoviesCount = await fetchTotalMovies(
    year,
    genre,
    minRating,
    search,
    startYear,
    endYear,
    startLetter,
    endLetter,
  );
  const totalPages = Math.ceil(totalMoviesCount / limit);

  // Return the collection and pagination details.
  return res.status(200).json({
    success: true,
    count: movies.length,
    data: movies,
    page: page,
    limit: limit,
    total: totalMoviesCount,
    totalPages: totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  });
}

// GET /api/movies/:id - find and return one movie by ID.
export async function getMovieById(req: Request, res: Response) {
  // Convert the route parameter to a numeric ID.
  const movieId = Number(req.params.id);

  // Fetch the movie by ID from the database.
  const movie = await fetchMovieById(movieId);

  // Return a 404 error when no matching movie exists.
  if (!movie) {
    throw new AppError("Movie not found", 404);
  }

  // Return the matching movie in a successful response.
  return res.status(200).json({
    success: true,
    data: movie,
  });
}

// GET /api/movies/year/:year - return all movies for a given year.
export async function getMovieByYear(req: Request, res: Response) {
  // Convert the route parameter to a number.
  const searchYear = Number(req.params.year);

  // Fetch movies by year from the database.
  const moviesByYear = await fetchMovieByYear(searchYear);
  // Return a 404 error when the year has no matches.
  if (moviesByYear.length === 0) {
    throw new AppError(`No movies found for year ${searchYear}`, 404);
  }

  // Return the matching movies and result count.
  return res.status(200).json({
    success: true,
    count: moviesByYear.length,
    data: moviesByYear,
  });
}

// GET /api/movies/genre/:genre - return all movies for a genre.
export async function getMovieByGenre(req: Request, res: Response) {
  // Get the genre from the route parameter.
  const searchGenre = String(req.params.genre).trim();

  // Filter the collection case-insensitively by genre.
  const moviesByGenre = await fetchMovieByGenre(searchGenre);

  // Return a 404 error when the genre has no matches.
  if (moviesByGenre.length === 0) {
    throw new AppError(`No movies found for genre ${searchGenre}`, 404);
  }

  // Return the matching movies and result count.
  return res.status(200).json({
    success: true,
    count: moviesByGenre.length,
    data: moviesByGenre,
  });
}

// GET /api/movies/ratings/:rating - return movies at or above a rating.
export async function getMovieByRating(req: Request, res: Response) {
  // Convert the route parameter to a numeric rating.
  const rating = Number(req.params.rating);

  // Fetch movies with ratings at or above the threshold from the database.
  const moviesByRating = await fetchMovieByRating(rating);

  // Return a 404 error when no movie meets the threshold.
  if (moviesByRating.length === 0) {
    throw new AppError(`Found no movies with ratings of ${rating}`, 404);
  }

  // Return the matching movies and result count.
  return res.status(200).json({
    success: true,
    count: moviesByRating.length,
    data: moviesByRating,
  });
}

// PUT /api/movies/:id - replace an existing movie's fields.
export async function updateMovie(req: Request, res: Response) {
  // 1. Locate the movie by route ID.
  const movieId = Number(req.params.id);

  // 2. Reject missing or non-integer ID values.
  if (!Number.isInteger(movieId) || movieId < 1) {
    throw new AppError("Please provide a valid positive integer ID", 400);
  }

  // 3. Replace the existing movie with the submitted fields.
  const title = req.body.title.trim();

  const genre = req.body.genre.trim();

  const director =
    typeof req.body.director === "string" ? req.body.director.trim() : null;

  const year = req.body.year;

  const rating = req.body.rating ?? null;

  const duration_minutes = req.body.durationMinutes ?? null;

  const country =
    typeof req.body.country === "string" ? req.body.country.trim() : null;

  const language =
    typeof req.body.language === "string" ? req.body.language.trim() : null;

  const updatedMovie = await updateMovieInDatabase(
    movieId,
    title,
    year,
    duration_minutes,
    rating,
    language,
    country,
    genre,
    director,
  );

  // 7. Return the replaced movie.
  return res.status(200).json({
    success: true,
    message: "Movie record updated successfully",
    data: updatedMovie,
  });
}

// PATCH /api/movies/:id - merge supplied fields into an existing movie.
export async function patchMovie(req: Request, res: Response) {
  // 1. Locate the movie by route ID.
  const movieId = Number(req.params.id);

  // 2. Reject missing or non-integer ID values.
  if (!Number.isInteger(movieId) || movieId < 1) {
    throw new AppError("Please provide a valid positive integer ID", 400);
  }
  // 3. Read the fields supplied in the request body.
  const title =
    typeof req.body.title === "string" ? req.body.title.trim() : undefined;

  const genre =
    typeof req.body.genre === "string" ? req.body.genre.trim() : undefined;

  const director =
    typeof req.body.director === "string"
      ? req.body.director.trim()
      : undefined;

  const year = req.body.year;

  const rating = req.body.rating ?? undefined;
  const duration_minutes = req.body.durationMinutes ?? undefined;

  const country =
    typeof req.body.country === "string" ? req.body.country.trim() : undefined;

  const language =
    typeof req.body.language === "string"
      ? req.body.language.trim()
      : undefined;

  // 4. Apply the supplied changes to the movie in the database.
  const patchedMovie = await patchMovieInDatabase(
    movieId,
    title,
    year,
    duration_minutes,
    rating,
    language,
    country,
    genre,
    director,
  );

  // 5. Return the updated movie.
  return res.status(200).json({
    success: true,
    message: "Movie record updated successfully.",
    data: patchedMovie,
  });
}

// DELETE /api/movies/:id - remove a movie and confirm the deletion.
export async function deleteMovie(req: Request, res: Response) {
  // 1. Convert the route parameter to a numeric ID.
  const movieId = Number(req.params.id);

  // 2. Reject missing or non-integer ID values.
  if (!Number.isInteger(movieId) || movieId < 1) {
    throw new AppError("Please provide a valid positive integer ID", 400);
  }

  // 3.Call Method to Delete
  await deleteMovieInDatabase(movieId);

  return res.status(200).json({
    success: true,
    message: "Movie deleted successfully",
  });
}
