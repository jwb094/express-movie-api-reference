import { movies } from "../data/movie.js";
// GET all movies - return the collection and record count.
export function getAllMovies(req, res) {
    console.log(req.params);
    // 1. Read the shared movie collection.
    // 2. Return the movies and collection count.
    res.status(200).json({
        success: true,
        count: movies.length,
        data: movies,
    });
}
// GET movie by ID - find and return one matching record.
export function getMovieById(req, res) {
    // 1. Convert the route parameter to a numeric ID.
    const movieId = Number(req.params.id);
    // 2. Find the matching movie and return success or not-found.
    const movie = movies.find((movie) => movie.id === movieId);
    if (!movie) {
        return res.status(404).json({
            success: false,
            message: "Movie not found",
        });
    }
    return res.status(200).json({
        success: true,
        data: movie,
    });
}
export function getMovieByYear(req, res) {
    // 1. Convert the route parameter to a number.
    const searchYear = Number(req.params.year);
    if (!Number.isInteger(searchYear) || searchYear < 1) {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid year",
        });
    }
    // 2. Find movies matching the year.
    const moviesByYear = movies.filter((movie) => movie.year === searchYear);
    // 3. Check whether any movies were found.
    if (moviesByYear.length === 0) {
        return res.status(404).json({
            success: false,
            message: `No movies found for year ${searchYear}`,
        });
    }
    // 4. Return matching movies.
    return res.status(200).json({
        success: true,
        count: moviesByYear.length,
        data: moviesByYear,
    });
}
export function getMovieByGenre(req, res) {
    // 1. Get the genre from the route parameter.
    const searchGenre = String(req.params.genre);
    // 2. Find movies matching the genre.
    const moviesByGenre = movies.filter((movie) => movie.genre.toLowerCase() === (searchGenre.toLowerCase()));
    // 3. Check whether any movies were found.
    if (moviesByGenre.length === 0) {
        return res.status(404).json({
            success: false,
            message: `No movies found for genre ${searchGenre}`,
        });
    }
    // 4. Return matching movies.
    return res.status(200).json({
        success: true,
        count: moviesByGenre.length,
        data: moviesByGenre,
    });
}
export function getMovieByRating(req, res) {
    // 1. Get the genre from the route parameter.
    const rating = Number(req.params.rating);
    // 2. Find movies matching the genre.
    const moviesByGenre = movies.filter((movie) => movie.rating >= rating);
    // 3. Check whether any movies were found.
    if (moviesByGenre.length === 0) {
        return res.status(404).json({
            success: false,
            message: `Found no movies with ratings of ${rating}`,
        });
    }
    // 4. Return matching movies.
    return res.status(200).json({
        success: true,
        count: moviesByGenre.length,
        data: moviesByGenre,
    });
}
// DELETE movie - remove a matching record from the collection.
export function deleteMovieById(req, res) {
    // 1. Locate the movie index using the route ID.
    const movieId = Number(req.params.id);
    const movieIndex = movies.findIndex((movie) => movie.id === movieId);
    // 2. Return not-found or remove the movie and confirm deletion.
    if (movieIndex === -1) {
        return res.status(404).json({
            success: false,
            message: "Movie not found",
        });
    }
    movies.splice(movieIndex, 1);
    return res.status(200).json({
        success: true,
        message: "Movie deleted successfully",
    });
}
// POST movie - validate input, generate an ID, and add a record.
export function createMovie(req, res) {
    // 1. Read and validate the incoming movie fields.
    const { title, genre, year, rating, director, durationMinutes, language, country, } = req.body ?? {};
    // if (typeof title !== "string" || title.trim() === "") {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Title must be a non-empty string",
    //   });
    // }
    // if (typeof genre !== "string" || genre.trim() === "") {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Genre must be a non-empty string",
    //   });
    // }
    // if (typeof year !== "number" || !Number.isInteger(year) || year < 1) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Year must be a positive integer",
    //   });
    // }
    // if (
    //   rating !== undefined &&
    //   (typeof rating !== "number" || rating < 0 || rating > 10)
    // ) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Rating must be a number between 0 and 10",
    //   });
    // }
    // if (
    //   director !== undefined &&
    //   (typeof director !== "string" || director.trim() === "")
    // ) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Director must be a non-empty string",
    //   });
    // }
    // if (
    //   durationMinutes !== undefined &&
    //   (typeof durationMinutes !== "number" ||
    //     !Number.isInteger(durationMinutes) ||
    //     durationMinutes < 1)
    // ) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Duration must be a positive integer",
    //   });
    // }
    // if (
    //   language !== undefined &&
    //   (typeof language !== "string" || language.trim() === "")
    // ) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Language must be a non-empty string",
    //   });
    // }
    // if (
    //   country !== undefined &&
    //   (typeof country !== "string" || country.trim() === "")
    // ) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Country must be a non-empty string",
    //   });
    // }
    // 2. Build the movie and add it to the collection.
    const id = Math.max(0, ...movies.map((movie) => movie.id)) + 1;
    const newMovie = {
        id,
        title: title.trim(),
        genre: genre.trim(),
        year,
        rating: rating ?? 0,
        director: typeof director === "string" ? director.trim() : "Unknown",
        durationMinutes: durationMinutes ?? 0,
        language: typeof language === "string" ? language.trim() : "Unknown",
        country: typeof country === "string" ? country.trim() : "Unknown",
    };
    movies.push(newMovie);
    // 3. Return the newly created movie.
    return res.status(201).json({
        success: true,
        message: "New Movie has been created",
        newMovie,
    });
}
// PUT movie - replace the main fields and supplied optional details.
export function updateMovie(req, res) {
    // 1. Locate the movie by route ID.
    const movieId = Number(req.params.id);
    const movieIndex = movies.findIndex((movie) => movie.id === movieId);
    if (movieIndex === -1) {
        return res.status(404).json({
            success: false,
            message: "Movie not found",
        });
    }
    // 2. Read and validate all required fields.
    const { title, genre, year, rating, director, durationMinutes, language, country, } = req.body ?? {};
    if (typeof title !== "string" || title.trim() === "") {
        return res.status(400).json({
            success: false,
            message: "Title must be a non-empty string",
        });
    }
    if (typeof genre !== "string" || genre.trim() === "") {
        return res.status(400).json({
            success: false,
            message: "Genre must be a non-empty string",
        });
    }
    if (typeof year !== "number" || !Number.isInteger(year) || year < 1) {
        return res.status(400).json({
            success: false,
            message: "Year must be a positive integer",
        });
    }
    if (rating !== undefined &&
        (typeof rating !== "number" || rating < 0 || rating > 10)) {
        return res.status(400).json({
            success: false,
            message: "Rating must be a number between 0 and 10",
        });
    }
    if (director !== undefined &&
        (typeof director !== "string" || director.trim() === "")) {
        return res.status(400).json({
            success: false,
            message: "Director must be a non-empty string",
        });
    }
    if (durationMinutes !== undefined &&
        (typeof durationMinutes !== "number" ||
            !Number.isInteger(durationMinutes) ||
            durationMinutes < 1)) {
        return res.status(400).json({
            success: false,
            message: "Duration must be a positive integer",
        });
    }
    if (language !== undefined &&
        (typeof language !== "string" || language.trim() === "")) {
        return res.status(400).json({
            success: false,
            message: "Language must be a non-empty string",
        });
    }
    if (country !== undefined &&
        (typeof country !== "string" || country.trim() === "")) {
        return res.status(400).json({
            success: false,
            message: "Country must be a non-empty string",
        });
    }
    // 3. Replace the stored record and return the result.
    movies[movieIndex] = {
        id: movieId,
        title: title.trim(),
        genre: genre.trim(),
        year,
        rating: rating ?? movies[movieIndex].rating,
        director: typeof director === "string"
            ? director.trim()
            : movies[movieIndex].director,
        durationMinutes: durationMinutes ?? movies[movieIndex].durationMinutes,
        language: typeof language === "string"
            ? language.trim()
            : movies[movieIndex].language,
        country: typeof country === "string" ? country.trim() : movies[movieIndex].country,
    };
    return res.status(200).json({
        success: true,
        message: "Movie updated successfully",
        data: movies[movieIndex],
    });
}
// PATCH movie - merge supplied fields into an existing record.
export function patchMovie(req, res) {
    // 1. Locate the movie by route ID.
    const movieId = Number(req.params.id);
    // 2. Find movie index
    const movieIndex = movies.findIndex((movie) => movie.id === movieId);
    // 3. Check whether movie exists
    if (movieIndex === -1) {
        return res.status(404).json({
            success: false,
            message: "Movie not found",
        });
    }
    // 4. Validate the request body and supplied fields.
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        return res.status(400).json({
            success: false,
            message: "Request body must be a valid object",
        });
    }
    const { title, genre, year, rating, director, durationMinutes, language, country, } = req.body ?? {};
    // 5. Validate supplied fields
    if (title === undefined &&
        genre === undefined &&
        year === undefined &&
        rating === undefined &&
        director === undefined &&
        durationMinutes === undefined &&
        language === undefined &&
        country === undefined) {
        return res.status(400).json({
            success: false,
            message: "At least one field must be provided",
        });
    }
    if (title !== undefined) {
        if (typeof title !== "string" || title.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Title must be a non-empty string",
            });
        }
    }
    if (genre !== undefined) {
        if (typeof genre !== "string" || genre.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Genre must be a non-empty string",
            });
        }
    }
    if (year !== undefined &&
        (typeof year !== "number" || !Number.isInteger(year) || year < 1)) {
        return res.status(400).json({
            success: false,
            message: "Year must be a positive integer",
        });
    }
    if (rating !== undefined &&
        (typeof rating !== "number" || rating < 0 || rating > 10)) {
        return res.status(400).json({
            success: false,
            message: "Rating must be a number between 0 and 10",
        });
    }
    if (director !== undefined &&
        (typeof director !== "string" || director.trim() === "")) {
        return res.status(400).json({
            success: false,
            message: "Director must be a non-empty string",
        });
    }
    if (durationMinutes !== undefined &&
        (typeof durationMinutes !== "number" ||
            !Number.isInteger(durationMinutes) ||
            durationMinutes < 1)) {
        return res.status(400).json({
            success: false,
            message: "Duration must be a positive integer",
        });
    }
    if (language !== undefined &&
        (typeof language !== "string" || language.trim() === "")) {
        return res.status(400).json({
            success: false,
            message: "Language must be a non-empty string",
        });
    }
    if (country !== undefined &&
        (typeof country !== "string" || country.trim() === "")) {
        return res.status(400).json({
            success: false,
            message: "Country must be a non-empty string",
        });
    }
    // 6. Merge existing movie with supplied updates
    const updatedMovie = {
        ...movies[movieIndex],
        ...(title !== undefined && { title: title.trim() }),
        ...(genre !== undefined && { genre: genre.trim() }),
        ...(year !== undefined && { year }),
        ...(rating !== undefined && { rating }),
        ...(director !== undefined && { director: director.trim() }),
        ...(durationMinutes !== undefined && { durationMinutes }),
        ...(language !== undefined && { language: language.trim() }),
        ...(country !== undefined && { country: country.trim() }),
    };
    movies[movieIndex] = updatedMovie;
    // 7. Return updated movie
    return res.status(200).json({
        success: true,
        message: "Movie updated successfully",
        data: movies[movieIndex],
    });
}
