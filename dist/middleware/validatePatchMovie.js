export function validatePatchMovie(req, res, next) {
    // Reject malformed bodies before reading any movie fields.
    if (!req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body)) {
        return res.status(400).json({
            success: false,
            message: "Request body must be a valid object",
        });
    }
    // Read the fields that PATCH clients are allowed to change.
    const { title, genre, year, rating, director, durationMinutes, language, country, } = req.body;
    // Require at least one change, then validate only the fields provided.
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
    if (year !== undefined && (typeof year !== "number" || !Number.isInteger(year) || year < 1)) {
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
    // Continue to the route handler once every supplied field is valid.
    next();
}
