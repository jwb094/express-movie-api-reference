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
  // 1. Extract pagination parameters &  sorting query parameters.
  const page: number = Number(req.query.page ?? 1);
  const limit: number = Number(req.query.limit ?? 10);
  const sortByQuery = req.query.sortBy;
  const orderByQuery = req.query.order;

  // 2. Extract the optional year,genre and minimum rating filter.
  const year =
    req.query.year !== undefined ? Number(req.query.year) : undefined;

  const genre =
    typeof req.query.genre === "string" ? req.query.genre.trim() : undefined;

  const minRating =
    req.query.minRating !== undefined ? Number(req.query.minRating) : undefined;

  const search =
    typeof req.query.title === "string" ? req.query.title.trim() : undefined;

  // 3. Define the allowed sorting fields and directions.
  const allowedSortFields = [
    "title",
    "release_year",
    "rating",
    "id",
    "duration_minutes",
    "language",
    "country",
  ];
  const allowedSortOrders = ["asc", "desc"];

  // 4. Apply defaults and normalise sorting direction.
  const sortBy = typeof sortByQuery === "string" ? sortByQuery : "id";

  const orderBy =
    typeof orderByQuery === "string" ? orderByQuery.toLowerCase() : "asc";
  // 5. Validate the sorting field and sorting direction.
  if (
    sortByQuery !== undefined &&
    (typeof sortByQuery !== "string" || !allowedSortFields.includes(sortBy))
  ) {
    throw new AppError(
      `Invalid sort field. Allowed fields: ${allowedSortFields.join(", ")}`,
      400,
    );
  }

  if (
    orderByQuery !== undefined &&
    (typeof orderByQuery !== "string" || !allowedSortOrders.includes(orderBy))
  ) {
    throw new AppError(
      `Invalid sort order. Allowed orders: ${allowedSortOrders.join(", ")}`,
      400,
    );
  }

  // 6. Validate the page number , page size, year filter and genre type and value
  if (!Number.isInteger(page) || page < 1) {
    throw new AppError("Please provide a valid positive integer for page", 400);
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new AppError("Please provide a valid limit between 1 and 100", 400);
  }

  if (year !== undefined && (!Number.isInteger(year) || year < 1)) {
    throw new AppError("Please provide a valid positive integer for year", 400);
  }

  if (req.query.genre !== undefined && (!genre || !genre.length)) {
    throw new AppError("Please provide a valid genre", 400);
  }

  if (req.query.genre !== undefined && typeof req.query.genre !== "string") {
    throw new AppError("Genre must be a valid string", 400);
  }

  if (req.query.title !== undefined && typeof req.query.title !== "string") {
    throw new AppError("Title must be a valid string", 400);
  }

  if (req.query.title !== undefined && !search) {
    throw new AppError("Please provide a valid movie title", 400);
  }

  if (
    minRating !== undefined &&
    (!Number.isFinite(minRating) || minRating < 0 || minRating > 10)
  ) {
    throw new AppError("Please provide a rating between 0 and 10", 400);
  }

  // 7. Fetch movies from the database and Count.
  const movies = await fetchAllMovies(
    page,
    limit,
    sortBy,
    orderBy,
    year,
    genre,
    minRating,
    search,
  );
  const totalMoviesCount = await fetchTotalMovies(
    year,
    genre,
    minRating,
    search,
  );
  const totalPages = Math.ceil(totalMoviesCount / limit);
  // 8. Check whether the result collection is empty.
  if (movies.length === 0) {
    return res.status(200).json({
      success: true,
      count: 0,
      data: [],
      message: "No movies found",
      page: page,
      limit: limit,
      total: totalMoviesCount,
      totalPages: Math.ceil(totalMoviesCount / limit),
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    });
  }

  // 9. Return the collection and pagination details.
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
  // 1. Convert the route parameter to a numeric ID.
  const movieId = Number(req.params.id);

  // 2. Validate the movie ID.
  if (!Number.isInteger(movieId) || movieId < 1) {
    throw new AppError("Please provide a valid positive integer ID", 400);
  }

  // 3. Fetch the movie by ID from the database.
  const movie = await fetchMovieById(movieId);

  // 4. Return a 404 error when no matching movie exists.
  if (!movie) {
    throw new AppError("Movie not found", 404);
  }

  // 5. Return the matching movie in a successful response.
  return res.status(200).json({
    success: true,
    data: movie,
  });
}

// GET /api/movies/year/:year - return all movies for a given year.
export async function getMovieByYear(req: Request, res: Response) {
  // 1. Convert the route parameter to a number.
  const searchYear = Number(req.params.year);

  // 2. Reject missing, non-integer, or non-positive year values.
  if (!Number.isInteger(searchYear) || searchYear < 1) {
    throw new AppError("Please provide a valid year", 400);
  }

  // 3. Fetch movies by year from the database.
  const moviesByYear = await fetchMovieByYear(searchYear);
  // 4. Return a 404 error when the year has no matches.
  if (moviesByYear.length === 0) {
    throw new AppError(`No movies found for year ${searchYear}`, 404);
  }

  // 5. Return the matching movies and result count.
  return res.status(200).json({
    success: true,
    count: moviesByYear.length,
    data: moviesByYear,
  });
}

// GET /api/movies/genre/:genre - return all movies for a genre.
export async function getMovieByGenre(req: Request, res: Response) {
  // 1. Get the genre from the route parameter.
  const searchGenre = String(req.params.genre).trim();

  // 2. Reject values that cannot be treated as strings.
  if (!searchGenre) {
    throw new AppError("Please provide a valid genre", 400);
  }

  // 3. Filter the collection case-insensitively by genre.
  const moviesByGenre = await fetchMovieByGenre(searchGenre);

  // 4. Return a 404 error when the genre has no matches.
  if (moviesByGenre.length === 0) {
    throw new AppError(`No movies found for genre ${searchGenre}`, 404);
  }

  // 5. Return the matching movies and result count.
  return res.status(200).json({
    success: true,
    count: moviesByGenre.length,
    data: moviesByGenre,
  });
}

// GET /api/movies/ratings/:rating - return movies at or above a rating.
export async function getMovieByRating(req: Request, res: Response) {
  // 1. Convert the route parameter to a numeric rating.
  const rating = Number(req.params.rating);

  // 2. Reject missing or non-integer rating values.
  if (!Number.isFinite(rating) || rating < 0 || rating > 10) {
    throw new AppError("Please provide a rating between 0 and 10", 400);
  }

  // 3. Fetch movies with ratings at or above the threshold from the database.
  const moviesByRating = await fetchMovieByRating(rating);

  // 4. Return a 404 error when no movie meets the threshold.
  if (moviesByRating.length === 0) {
    throw new AppError(`Found no movies with ratings of ${rating}`, 404);
  }

  // 5. Return the matching movies and result count.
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
