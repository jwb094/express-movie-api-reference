export function validateMovie(req, res, next) {
    // 1. Check that the request body is an object.
    if (!req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body)) {
        return res.status(400).json({
            success: false,
            message: "Request body must be a valid object",
        });
    }
    // 2. Extract movie information.
    const { title, genre, year } = req.body;
    // 3. Validate title.
    if (typeof title !== "string" || title.trim() === "") {
        return res.status(400).json({
            success: false,
            message: "Title must be a non-empty string",
        });
    }
    // 4. Validate genre.
    if (typeof genre !== "string" || genre.trim() === "") {
        return res.status(400).json({
            success: false,
            message: "Genre must be a non-empty string",
        });
    }
    // 5. Validate year.
    if (typeof year !== "number" ||
        !Number.isInteger(year) ||
        year < 1) {
        return res.status(400).json({
            success: false,
            message: "Year must be a positive integer",
        });
    }
    // 6. All validation checks passed.
    next();
}
