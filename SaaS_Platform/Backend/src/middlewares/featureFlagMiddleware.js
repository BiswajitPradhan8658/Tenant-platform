const { isFeatureEnabledForCountry } = require('../services/featureFlagService');
const prisma = require('../config/prismaClient');

/**
 * Feature Flag Middleware
 * Blocks access to endpoints if feature flag is disabled for organization's country
 * Should be applied to routes that require feature flag checks
 */

/**
 * Middleware factory to check if a feature is enabled for the user's organization
 * @param {string} featureName - Name of the feature flag to check
 * @returns {Function} Express middleware function
 * 
 * Usage: router.get('/api/endpoint', requireFeature('FEATURE_NAME'), controller);
 */
const requireFeature = (featureName) => {
  return async (req, res, next) => {
    try {
      // Ensure user is authenticated
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }

      // SUPER_ADMIN bypass - can access any feature
      if (req.user.role === 'SUPER_ADMIN') {
        return next();
      }

      const organizationId = req.user.organizationId;

      // Get organization with country
      const organization = await prisma.organization.findUnique({
        where: { id: organizationId },
        select: { id: true, name: true, country: true },
      });

      if (!organization) {
        return res.status(404).json({ message: 'Organization not found' });
      }

      // Check if feature is enabled for this organization's country
      const enabled = await isFeatureEnabledForCountry(featureName, organization.country);

      if (!enabled) {
        return res.status(403).json({
          message: `Feature '${featureName}' is not available in your region (${organization.country})`,
          featureName,
          country: organization.country,
        });
      }

      // Attach feature flag status to request for logging purposes
      req.featureFlag = {
        name: featureName,
        enabled: true,
        country: organization.country,
      };

      next();
    } catch (error) {
      console.error(`Feature flag check failed for ${featureName}:`, error);
      // Fail secure - block feature access on error
      return res.status(403).json({
        message: `Feature access denied due to validation error`,
        featureName,
      });
    }
  };
};

/**
 * Middleware to check if a feature is enabled and block disabled features
 * Can be used as a wrapper for specific feature endpoints
 * @param {string} featureName - Name of the feature flag to check
 * @param {string} customErrorMessage - Optional custom error message
 * @returns {Function} Express middleware function
 */
const checkFeatureAccess = (featureName, customErrorMessage) => {
  return requireFeature(featureName);
};

/**
 * Middleware to log feature flag access for audit purposes
 * Should be used alongside requireFeature
 */
const logFeatureFlagAccess = async (req, res, next) => {
  try {
    if (req.featureFlag && req.user && req.user.organizationId) {
      const { createAuditLog, AuditLogActions } = require('../services/auditLogService');

      await createAuditLog({
        organizationId: req.user.organizationId,
        userId: req.user.id,
        action: AuditLogActions.FEATURE_FLAG_ACCESS,
        metadata: {
          featureName: req.featureFlag.name,
          country: req.featureFlag.country,
          endpoint: req.originalUrl,
          method: req.method,
        },
      });
    }
  } catch (error) {
    console.error('Failed to log feature flag access:', error);
    // Don't fail the request if audit logging fails
  }

  next();
};

module.exports = {
  requireFeature,
  checkFeatureAccess,
  logFeatureFlagAccess,
};
