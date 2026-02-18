// Role-based Authorization Middleware
// Enforces role hierarchy and prevents privilege escalation

const { hasRoleLevel, canManageUser, canAccessOrganization } = require('../utils/roleHierarchy');

// Middleware factory: Check if user has required role level
// Usage: app.use('/admin', requireRole('ADMIN'), routes)
const requireRole = (requiredRole) => {
  return (req, res, next) => {
    try {
      // Check if user is authenticated (set by authMiddleware)
      if (!req.user) {
        return res.status(401).json({ message: 'User not authenticated' });
      }

      // Check if user has required role level
      if (!hasRoleLevel(req.user.role, requiredRole)) {
        return res.status(403).json({
          message: `Access denied: ${requiredRole} role or higher required`,
          requiredRole,
          userRole: req.user.role
        });
      }

      // User has required role, continue
      next();
    } catch (error) {
      res.status(500).json({ message: 'Authorization check failed', error: error.message });
    }
  };
};

// Middleware: Check if user can manage a target user
// Prevents privilege escalation
// Usage: req.params.targetUserId should be available
const requireCanManageUser = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    // Get target user's role (must be set in request)
    const targetUserRole = req.targetUser?.role;

    if (!targetUserRole) {
      return res.status(400).json({ message: 'Target user information missing' });
    }

    // Check if current user can manage this user
    if (!canManageUser(req.user.role, targetUserRole)) {
      return res.status(403).json({
        message: 'Access denied: Cannot manage users at this role level',
        userRole: req.user.role,
        targetUserRole
      });
    }

    next();
  } catch (error) {
    res.status(500).json({ message: 'Authorization check failed', error: error.message });
  }
};

// Middleware: Check if user can access organization data
// SUPER_ADMIN can access any org, others can only access their own
const requireCanAccessOrganization = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    // Get target organization ID (must be in params or query)
    const targetOrgId = req.params.organizationId || req.query.organizationId;

    if (!targetOrgId) {
      return res.status(400).json({ message: 'Organization ID required' });
    }

    // Check if user can access this organization
    if (!canAccessOrganization(req.user.role, req.user.organizationId, targetOrgId)) {
      return res.status(403).json({
        message: 'Access denied: Cannot access this organization',
        userRole: req.user.role
      });
    }

    next();
  } catch (error) {
    res.status(500).json({ message: 'Authorization check failed', error: error.message });
  }
};

module.exports = {
  requireRole,
  requireCanManageUser,
  requireCanAccessOrganization,
};
