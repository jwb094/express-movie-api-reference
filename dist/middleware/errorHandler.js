import { AppError } from "../utils/AppError.js";
export function errorHandler(err, req, res, next) {
    // Log the error for server-side debugging, then return a generic response.
    console.error(err);
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
        });
    }
    return res.status(500).json({
        success: false,
        message: "Internal Server Error",
    });
}
