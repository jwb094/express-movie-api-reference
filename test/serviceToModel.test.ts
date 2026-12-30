import { randomUUID } from "node:crypto";
import { afterAll, afterEach, describe, expect, it } from "vitest";
import { pool } from "../src/config/database.js";
import {
  createMovieInDatabase,
  fetchMovieById,
  fetchMovieByYear,
  patchMovieInDatabase,
} from "../src/services/movieServices.js";

const createdMovieIds: number[] = [];

async function createTestMovie(releaseYear = 2025) {
  const movie = await createMovieInDatabase(
    `Service integration ${randomUUID()}`,
    releaseYear,
    120,
    7.5,
    "English",
    "United States",
    "Drama",
  );

  createdMovieIds.push(Number(movie.id));
  return movie;
}

afterEach(async () => {
  if (createdMovieIds.length > 0) {
    await pool.query("DELETE FROM movies WHERE id = ANY($1::bigint[])", [
      createdMovieIds,
    ]);
    createdMovieIds.length = 0;
  }
});

afterAll(async () => {
  await pool.end();
});

describe("movie services with the test database", () => {
  it("creates and returns a persisted movie", async () => {
    const movie = await createTestMovie();

    expect(movie).toMatchObject({
      title: expect.stringContaining("Service integration"),
      release_year: 2025,
      rating: "7.5",
      genres: ["Drama"],
    });

    const persistedMovie = await fetchMovieById(Number(movie.id));
    expect(persistedMovie).toMatchObject({ id: movie.id, title: movie.title });
  });

  it("fetches a persisted movie by ID", async () => {
    const createdMovie = await createTestMovie();

    await expect(fetchMovieById(Number(createdMovie.id))).resolves.toMatchObject({
      id: createdMovie.id,
      title: createdMovie.title,
      genres: ["Drama"],
    });
  });

  it("fetches persisted movies by release year", async () => {
    const createdMovie = await createTestMovie(2042);

    const movies = await fetchMovieByYear(2042);

    expect(movies).toContainEqual(
      expect.objectContaining({
        id: createdMovie.id,
        title: createdMovie.title,
      }),
    );
  });

  it("persists movie changes through the patch service", async () => {
    // Creates a real test-database movie that is removed after this test.
    const createdMovie = await createTestMovie();
    const updatedTitle = `Updated service integration ${randomUUID()}`;

    const updatedMovie = await patchMovieInDatabase(
      Number(createdMovie.id),
      updatedTitle,
      undefined,
      undefined,
      8.5,
      undefined,
      undefined,
      undefined,
    );

    // Check the patch response contains the updated fields and retains the genre.
    expect(updatedMovie).toMatchObject({
      id: createdMovie.id,
      title: updatedTitle,
      rating: "8.5",
      genres: ["Drama"],
    });

    // Fetch it again to verify the updates were persisted in PostgreSQL.
    await expect(fetchMovieById(Number(createdMovie.id))).resolves.toMatchObject({
      title: updatedTitle,
      rating: "8.5",
    });
  });
});
