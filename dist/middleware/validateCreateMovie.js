export function validateCreateMovie(req, res, next) {
    // Reject malformed bodies before reading any movie fields.
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        return res.status(400).json({
            success: false,
            message: "Request body must be a valid object",
        });
    }
    // Read required and optional movie fields from the request.
    const { title, genre, year, rating, director, durationMinutes, language, country, } = req.body;
    // Validate required fields first, then check each optional field when supplied.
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
    if (typeof year !== "number"
        || !Number.isInteger(year)
        || year < 1888
        || year > 2100) {
        return res.status(400).json({
            success: false,
            message: "Year must be an integer between 1888 and 2100",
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
    // Continue to the route handler once every field is valid.
    next();
}
