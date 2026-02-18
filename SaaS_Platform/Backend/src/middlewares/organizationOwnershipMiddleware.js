const prisma = require('../config/prismaClient');

/**
 * Middleware to check if user is organization owner
 * Must be used after authMiddleware
 * Expects organizationId in req.params or req.body.organizationId
 */
const requireOrganizationOwner = async (req, res, next) => {
  try {
    // Get organizationId from params or body
    const organizationId = req.params.organizationId || req.body.organizationId;

    if (!organizationId) {
      return res.status(400).json({
        message: 'Organization ID is required'
      });
    }

    // Get user from request (set by authMiddleware)
    const userId = req.user.id;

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

    // Store organization ID in request for use in controller
    req.organizationId = organizationId;

    next();
  } catch (error) {
    res.status(500).json({
      message: 'Authorization check failed',
      error: error.message
    });
  }
};

module.exports = { requireOrganizationOwner };
