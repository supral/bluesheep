// src/middleware/error.middleware.js

const errorHandler = (err, req, res, next) => {
    // Set a default status code of 500 (Internal Server Error) if one isn't already on the error object
    const statusCode = err.statusCode || 500;
    
    // Log the full error to the console for debugging purposes, especially the stack trace
    console.error(`ERROR 💥: ${err.message}`, err.stack);

    // Send a structured JSON response to the client
    res.status(statusCode).json({
        status: err.status || 'error',
        message: err.message || 'An unexpected error occurred on the server.',
        // In a development environment, you might want to send the stack trace for easier debugging
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
};

module.exports = errorHandler;