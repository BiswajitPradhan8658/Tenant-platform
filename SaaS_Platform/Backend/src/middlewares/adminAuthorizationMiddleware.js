// Role-based authorization middleware
// Allows access only if user role is ADMIN
const adminAuthorizationMiddleware = (req, res, next) => {
  try {
    // Check if user is set (should be set by authMiddleware)
    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    // Check if user role is ADMIN
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Access denied: Admin role required' });
    }

    // User is authorized, continue to next handler
    next();
  } catch (error) {
    res.status(500).json({ message: 'Authorization check failed', error: error.message });
  }
};

module.exports = adminAuthorizationMiddleware;
