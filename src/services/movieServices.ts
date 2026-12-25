import { pool } from "../config/database.js";
import type { PoolClient } from "pg";
import {
  createMovieInDatabase as createMovieInModel,
  fetchAllMovies as fetchAllMoviesInModel,
  fetchMovieByGenre as fetchMovieByGenreInModel,
  fetchMovieById as fetchMovieByIdInModel,
  fetchMovieByRating as fetchMovieByRatingInModel,
  fetchMovieByYear as fetchMovieByYearInModel,
  fetchTotalMovies as fetchTotalMoviesInModel,
  deleteMovieInDatabase as deleteMovieInModel,
  patchMovieInDatabase as patchMovieInModel,
  updateMovieInDatabase as updateMovieInModel,
} from "../models/movieModel.js";

/**
 * Retrieve a movie by ID from the movie model.
 *
 * @param {number} movieId - The ID of the movie to retrieve.
 * @param {PoolClient} [client] - Optional transaction client.
 * @returns {Promise<any>} The matching movie row or undefined.
 */
export async function fetchMovieById(movieId: number, client?: PoolClient) {
  return fetchMovieByIdInModel(movieId, client);
}

/**
 * Create a new movie in PostgreSQL within a transaction.
 *
 * @param {string} title - Movie title.
 * @param {number} release_year - Release year.
 * @param {number|null} duration_minutes - Runtime in minutes.
 * @param {number|null} rating - Movie rating.
 * @param {string|null} language - Primary language.
 * @param {string|null} country - Country of production.
 * @param {string} genre - Genre name.
 * @param {string} [director] - Director full name.
 * @return {Promise<any>} The newly created movie row.
 */
export async function createMovieInDatabase(
  title: string,
  release_year: number,
  duration_minutes: number | null,
  rating: number | null,
  language: string | null,
  country: string | null,
  genre: string,
  director?: string,
) {
  return createMovieInModel(
    title,
    release_year,
    duration_minutes,
    rating,
    language,
    country,
    genre,
    director,
  );
}

/**
 * Retrieve a sorted page of movies from PostgreSQL.
 *
 * @param {number} pageNo - One-based page number to retrieve.
 * @param {number} limit - Maximum number of movies per page.
 * @param {string} sortBy - Movie column used to sort the results.
 * @param {string} orderBy - Sort direction, such as ASC or DESC.
 * @return {Promise<any[]>} Movie rows for the requested page.
 */
// Retrieve all movies from PostgreSQL.
export async function fetchAllMovies(
  pageNo: number,
  limit: number,
  sortBy: string,
  orderBy: string,
  year: number | undefined,
  genre: string | undefined,
  minRating: number | undefined,
  search: string | undefined,
  startYear: number | undefined,
  endYear: number | undefined,
  startLetter: string | undefined,
  endLetter: string | undefined,
) {
  return fetchAllMoviesInModel(
    pageNo,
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
}

/**
 * Retrieve the total number of movies from PostgreSQL.
 *
 * @return {Promise<number>} The total movie count.
 */
export async function fetchTotalMovies(
  year: number | undefined,
  genre: string | undefined,
  minRating: number | undefined,
  search: string | undefined,
  startYear: number | undefined,
  endYear: number | undefined,
  startLetter: string | undefined,
  endLetter: string | undefined,
): Promise<number> {
  return fetchTotalMoviesInModel(
    year,
    genre,
    minRating,
    search,
    startYear,
    endYear,
    startLetter,
    endLetter,
  );
}

/**
 * Retrieve all movies released in a given year from PostgreSQL.
 *
 * @param {number} year - The release year to filter by.
 * @return {Promise<any[]>} Array of matching movie rows.
 */
// Retrieve all movies by release year from PostgreSQL.
export async function fetchMovieByYear(year: number) {
  return fetchMovieByYearInModel(year);
}

/**
 * Retrieve all movies matching a genre from PostgreSQL.
 *
 * @param {string} genre - The genre name to search (case-insensitive).
 * @return {Promise<any[]>} Array of matching movie rows.
 */
// Retrieve all movies by Genre from PostgreSQL.
export async function fetchMovieByGenre(genre: string) {
  return fetchMovieByGenreInModel(genre);
}

/**
 * Retrieve all movies with a rating at or above the threshold from PostgreSQL.
 *
 * @param {number} rating - The minimum rating.
 * @return {Promise<any[]>} Array of matching movie rows.
 */
// Retrieve all movies by release year from PostgreSQL.
export async function fetchMovieByRating(rating: number) {
  return fetchMovieByRatingInModel(rating);
}

/**
 * Update an existing movie in PostgreSQL within a transaction.
 *
 * @param {number} movieId - The movie ID to update.
 * @param {string} title - Movie title.
 * @param {number} release_year - Release year.
 * @param {number|null} duration_minutes - Runtime in minutes.
 * @param {number|null} rating - Movie rating.
 * @param {string|null} language - Primary language.
 * @param {string|null} country - Country of production.
 * @param {string} genre - Genre name.
 * @param {string} [director] - Director full name.
 * @return {Promise<any>} The updated movie row.
 */
export async function updateMovieInDatabase(
  movieId: number,
  title: string,
  release_year: number,
  duration_minutes: number | null,
  rating: number | null,
  language: string | null,
  country: string | null,
  genre: string,
  director?: string | null,
) {
  return updateMovieInModel(
    movieId,
    title,
    release_year,
    duration_minutes,
    rating,
    language,
    country,
    genre,
    director,
  );
}

/**
 * Apply the supplied movie field changes in a PostgreSQL transaction.
 *
 * @param {number} movieId - The ID of the movie to update.
 * @param {string|undefined} title - Updated movie title, if supplied.
 * @param {number|undefined} release_year - Updated release year, if supplied.
 * @param {number|undefined} duration_minutes - Updated runtime, if supplied.
 * @param {number|undefined} rating - Updated rating, if supplied.
 * @param {string|undefined} language - Updated language, if supplied.
 * @param {string|undefined} country - Updated country, if supplied.
 * @param {string|undefined} genre - Updated genre name, if supplied.
 * @param {string} [director] - Updated director's full name, if supplied.
 * @return {Promise<any>} The updated movie row.
 */
export async function patchMovieInDatabase(
  movieId: number,
  title: string | undefined,
  release_year: number | undefined,
  duration_minutes: number | undefined,
  rating: number | undefined,
  language: string | undefined,
  country: string | undefined,
  genre: string | undefined,
  director?: string,
) {
  return patchMovieInModel(
    movieId,
    title,
    release_year,
    duration_minutes,
    rating,
    language,
    country,
    genre,
    director,
  );
}

/**
 * Delete a movie from PostgreSQL.
 *
 * @param {number} movieId - The ID of the movie to delete.
 * @return {Promise<void>} Resolves when the movie has been deleted.
 */
export async function deleteMovieInDatabase(movieId: number) {
  return deleteMovieInModel(movieId);
}
