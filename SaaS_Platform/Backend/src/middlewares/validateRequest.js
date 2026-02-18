// Validation Middleware
// Validates request body against a Zod schema
// Catches validation errors and returns meaningful error messages

const validateRequest = (schema) => {
  return (req, res, next) => {
    try {
      // Validate request body against the provided schema
      const validatedData = schema.parse(req.body);

      // Attach validated data back to request
      req.body = validatedData;

      // Continue to next middleware/handler
      next();
    } catch (error) {
      // Extract validation errors from Zod (v4 uses `issues`, older versions used `errors`)
      const issues = Array.isArray(error?.issues)
        ? error.issues
        : Array.isArray(error?.errors)
          ? error.errors
          : null;

      if (!issues) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: [
            {
              field: "",
              message: error?.message || "Invalid request",
            },
          ],
        });
      }

      const validationErrors = issues.map((issue) => ({
        field: Array.isArray(issue.path) ? issue.path.join(".") : "",
        message: issue.message,
      }));

      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validationErrors,
      });
    }
  };
};

module.exports = validateRequest;
