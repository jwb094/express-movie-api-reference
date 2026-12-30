import { randomUUID } from "node:crypto";
import { afterAll, afterEach, describe, expect, it } from "vitest";
import { pool } from "../src/config/database.js";
import {
  createMovieInDatabase,
  deleteMovieInDatabase,
  fetchMovieById,
  patchMovieInDatabase,
  updateMovieInDatabase,
} from "../src/models/movieModel.js";

const createdMovieIds: number[] = [];

async function createTestMovie() {
  const movie = await createMovieInDatabase(
    `Transaction test ${randomUUID()}`,
    2020,
    110,
    7.5,
    "English",
    "United Kingdom",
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

describe("PostgreSQL transaction failures", () => {
  it("does not persist a movie when PostgreSQL rejects its release year", async () => {
    const title = `Invalid year create ${randomUUID()}`;

    await expect(
      createMovieInDatabase(
        title,
        1800,
        110,
        7.5,
        "English",
        "United Kingdom",
        "Drama",
      ),
    ).rejects.toThrow();

    const result = await pool.query("SELECT id FROM movies WHERE title = $1", [
      title,
    ]);
    expect(result.rows).toHaveLength(0);
  });

  it("rolls back a full update rejected by a PostgreSQL constraint", async () => {
    const movie = await createTestMovie();

    await expect(
      updateMovieInDatabase(
        Number(movie.id),
        "Updated transaction test",
        1800,
        110,
        7.5,
        "English",
        "United Kingdom",
        "Drama",
      ),
    ).rejects.toThrow();

    await expect(fetchMovieById(Number(movie.id))).resolves.toMatchObject({
      title: movie.title,
      release_year: 2020,
    });
  });

  it("rolls back a partial update rejected by a PostgreSQL constraint", async () => {
    const movie = await createTestMovie();

    await expect(
      patchMovieInDatabase(
        Number(movie.id),
        "Updated transaction test",
        1800,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
      ),
    ).rejects.toThrow();

    await expect(fetchMovieById(Number(movie.id))).resolves.toMatchObject({
      title: movie.title,
      release_year: 2020,
    });
  });

  it("rolls back an earlier patch update when a later transaction step fails", async () => {
    const movie = await createTestMovie();

    await expect(
      patchMovieInDatabase(
        Number(movie.id),
        `Updated transaction test ${randomUUID()}`,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        `Missing genre ${randomUUID()}`,
      ),
    ).rejects.toThrow("Invalid genre. Genre not found.");

    await expect(fetchMovieById(Number(movie.id))).resolves.toMatchObject({
      title: movie.title,
      genres: ["Drama"],
    });
  });

  it("rejects deletion of a movie that is not in the test database", async () => {
    await expect(deleteMovieInDatabase(-1)).rejects.toThrow(
      "Invalid movie. Movie not found.",
    );
  });
});
