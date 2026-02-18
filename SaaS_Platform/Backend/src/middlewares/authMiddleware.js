const jwt = require('jsonwebtoken');
const config = require('../config/config');

// JWT authentication middleware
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

    // Attach decoded user data to req.user
    req.user = decoded;

    // Continue to next middleware/route handler
    next();
  } catch (error) {
    // Handle invalid or expired token
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token has expired' });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    }

    // General error
    res.status(500).json({ message: 'Authentication failed', error: error.message });
  }
};

module.exports = authMiddleware;
