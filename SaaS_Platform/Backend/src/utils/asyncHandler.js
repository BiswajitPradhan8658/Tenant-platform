// Async Error Handler Utility
// Wraps async functions to automatically catch errors
// Without this, every async function needs try/catch blocks
// This eliminates repetitive error handling code

const asyncHandler = (fn) => {
  return (req, res, next) => {
    // Execute the async function and catch any errors
    // Forward errors to Express error middleware
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = asyncHandler;
