import { AppError } from "../utils/AppError.js";
export const errorHandler = (err, _req, res, _next) => {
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
    // 2.Handle malformed JSON errors.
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
    if (process.env.NODE_ENV === "development") {
        return res.status(500).json({
            success: false,
            status: 500,
            message: err instanceof Error ? err.message : "Unknown error",
        });
    }
    // Production: return a generic error response.
    return res.status(500).json({
        success: false,
        status: 500,
        message: "Internal Server Error",
    });
};
