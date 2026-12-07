// Log each incoming request, then pass control to the next middleware.
export function requestLogger(req, res, next) {
    // 1. Record the HTTP method and requested URL.
    console.log(`${req.method} ${req.originalUrl}`);
    // 2. Continue through the middleware chain.
    next();
}
