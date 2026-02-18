// Centralized error handling middleware
// Catches all errors and returns consistent JSON responses
const config = require('../config/config');

const errorHandler = (err, req, res, next) => {
  // Set default error values
  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'An unexpected error occurred';

  // Build error response
  const errorResponse = {
    success: false,
    message: message,
  };

  // Include stack trace only in development environment
  if (config.nodeEnv === 'development') {
    errorResponse.stack = err.stack;
    errorResponse.error = err;
  }

  // Log error for debugging
  console.error(`[Error ${statusCode}]: ${message}`);
  if (config.nodeEnv === 'development') {
    console.error(err);
  }

  // Send error response
  res.status(statusCode).json(errorResponse);
};

module.exports = errorHandler;
