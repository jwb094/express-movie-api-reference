import { AppError } from "../utils/AppError.js";
export const errorHandler = (err, req, res, next) => {
    // Log the error for server-side debugging.
    console.error(`Reached ErroHandlermiddleware - ${err}`);
    // 1. Handle expected application errors.
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            success: false,
            status: err.statusCode,
            message: err.message,
        });
    }
    // 2. Handle malformed JSON.
    // Log the error type when the thrown value provides one.
    // Checks that the value is an object.
    // Excludes null (JavaScript considers null an object).
    // Checks that the object contains a type property.
    if (typeof err === "object" &&
        err !== null &&
        "type" in err &&
        err.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            status: 400,
            message: "Invalid JSON request body",
        });
    }
    // 3. Handle unexpected errors.
    return res.status(500).json({
        success: false,
        status: 500,
        message: "Internal Server Error",
    });
};
