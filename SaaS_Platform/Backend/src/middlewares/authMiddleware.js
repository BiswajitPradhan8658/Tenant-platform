const jwt = require('jsonwebtoken');
const config = require('../config/config');

/**
 * JWT Authentication Middleware
 * Validates JWT token and attaches user context to request
 * 
 * Token structure includes:
 * - id: User ID
 * - email: User email
 * - role: Global user role (SUPER_ADMIN, ADMIN, STAFF, USER)
 * - activeOrganizationId: Current active organization context
 * - organizationRole: User's role in the active organization (optional)
 */
const authMiddleware = (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;

    // Check if Authorization header exists
    if (!authHeader) {
      return res.status(401).json({ message: 'Authorization header missing' });
    }

    // Extract token from "Bearer <token>" format
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : authHeader;

    // Check if token is provided
    if (!token) {
      return res.status(401).json({ message: 'Token missing' });
    }

    // Verify token using JWT_SECRET from config
    const decoded = jwt.verify(token, config.jwt.secret);

    // Validate required fields in token
    if (!decoded.id || !decoded.activeOrganizationId) {
      return res.status(400).json({ 
        message: 'Invalid token structure: missing required claims',
        details: 'Token must include id and activeOrganizationId'
      });
    }

    // Attach decoded user data to req.user
    // Include both global role and organization-specific role if present
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      activeOrganizationId: decoded.activeOrganizationId,
      organizationRole: decoded.organizationRole || decoded.role,
      timestamp: decoded.timestamp,
      
      // For backward compatibility
      organizationId: decoded.activeOrganizationId
    };

    // Continue to next middleware/route handler
    next();
  } catch (error) {
    // Handle invalid or expired token
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        message: 'Token has expired',
        code: 'TOKEN_EXPIRED'
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        message: 'Invalid token',
        code: 'INVALID_TOKEN'
      });
    }

    // General error
    res.status(500).json({ message: 'Authentication failed', error: error.message });
  }
};

module.exports = authMiddleware;
