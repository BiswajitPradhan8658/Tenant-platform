const prisma = require('../config/prismaClient');

/**
 * Organization Context Middleware
 * Validates that user belongs to the requested organization using JWT's activeOrganizationId
 * Must be used after authMiddleware
 * Supports organization ID from params, body, or query
 */
const organizationContextMiddleware = (req, res, next) => {
  try {
    // Ensure user is authenticated (authMiddleware should run first)
    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    // Get the organization ID from request (priority: params > body > query)
    const requestedOrgId = req.params.organizationId || req.body?.organizationId || req.query?.organizationId;

    // If no organization ID is requested, use user's active organization from JWT
    if (!requestedOrgId) {
      req.organizationId = req.user.activeOrganizationId;
      return next();
    }

    // Get the user's active organization from JWT token
    const userOrgId = req.user.activeOrganizationId;
    const userRole = req.user.role;

    // SUPER_ADMIN bypass: Global admins can access any organization
    if (userRole === 'SUPER_ADMIN') {
      req.organizationId = requestedOrgId;
      return next();
    }

    // Standard check: User must belong to the requested organization
    if (userOrgId !== requestedOrgId) {
      return res.status(403).json({
        message: 'Access denied: You do not belong to this organization',
        details: {
          requested: requestedOrgId,
          userOrganization: userOrgId
        }
      });
    }

    // Store organization ID in request for use in controller
    req.organizationId = requestedOrgId;
    next();
  } catch (error) {
    res.status(500).json({
      message: 'Organization context check failed',
      error: error.message
    });
  }
};

/**
 * Organization Owner Middleware
 * Verifies that user is the owner of the organization
 * Must be used after authMiddleware and organizationContextMiddleware
 * For admin-only operations requiring owner authorization
 */
const requireOrganizationOwner = async (req, res, next) => {
  try {
    // Get organizationId from request (should be set by organizationContextMiddleware)
    const organizationId = req.organizationId || req.params.organizationId || req.body.organizationId;

    if (!organizationId) {
      return res.status(400).json({
        message: 'Organization ID is required'
      });
    }

    // Get user from request (set by authMiddleware)
    const userId = req.user.id;
    const userRole = req.user.role;

    // SUPER_ADMIN bypass
    if (userRole === 'SUPER_ADMIN') {
      return next();
    }

    // Get organization and check owner
    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
      select: { ownerId: true }
    });

    if (!organization) {
      return res.status(404).json({
        message: 'Organization not found'
      });
    }

    // Check if user is owner
    if (organization.ownerId !== userId) {
      return res.status(403).json({
        message: 'Only organization owner can perform this action'
      });
    }

    next();
  } catch (error) {
    res.status(500).json({
      message: 'Authorization check failed',
      error: error.message
    });
  }
};

module.exports = { 
  organizationContextMiddleware,
  requireOrganizationOwner 
};
