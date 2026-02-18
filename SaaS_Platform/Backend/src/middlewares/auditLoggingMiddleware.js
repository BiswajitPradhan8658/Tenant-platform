const { createAuditLog, AuditLogActions } = require('../services/auditLogService');

/**
 * Middleware to attach audit logging function to the request object
 * Usage: res.locals.auditLog(action, metadata)
 */
const auditLoggingMiddleware = (req, res, next) => {
  // Attach audit log function to res.locals for easy access in controllers
  res.locals.auditLog = async (action, metadata = {}) => {
    try {
      const organizationId = req.user?.organizationId || req.body?.organizationId;
      const userId = req.user?.id;

      if (organizationId) {
        await createAuditLog(organizationId, userId, action, {
          ...metadata,
          ipAddress: req.ip,
          userAgent: req.get('user-agent'),
        });
      }
    } catch (error) {
      // Silently fail - don't interrupt main request flow
      console.error('Audit logging error:', error);
    }
  };

  next();
};

/**
 * Middleware specifically for login audit logging
 */
const loginAuditMiddleware = async (req, res, next) => {
  res.locals.logLogin = async (userId, organizationId) => {
    try {
      await createAuditLog(organizationId, userId, AuditLogActions.LOGIN, {
        email: req.body?.email,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        success: true,
      });
    } catch (error) {
      console.error('Login audit logging error:', error);
    }
  };

  res.locals.logLoginFailure = async (email, organizationId, reason) => {
    try {
      await createAuditLog(organizationId, null, AuditLogActions.LOGIN, {
        email,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        success: false,
        reason,
      });
    } catch (error) {
      console.error('Login failure audit logging error:', error);
    }
  };

  next();
};

/**
 * Middleware for organization update audit logging
 */
const organizationAuditMiddleware = async (req, res, next) => {
  res.locals.logOrgUpdate = async (organizationId, changes) => {
    try {
      await createAuditLog(
        organizationId,
        req.user?.id,
        AuditLogActions.ORGANIZATION_UPDATE,
        {
          changes,
          previousData: req.body?.previousData,
        }
      );
    } catch (error) {
      console.error('Organization audit logging error:', error);
    }
  };

  res.locals.logOrgCreate = async (organizationId, organizationData) => {
    try {
      await createAuditLog(
        organizationId,
        req.user?.id,
        AuditLogActions.ORGANIZATION_CREATE,
        {
          organizationName: organizationData.name,
          organizationId,
        }
      );
    } catch (error) {
      console.error('Organization creation audit logging error:', error);
    }
  };

  next();
};

/**
 * Middleware for subscription audit logging
 */
const subscriptionAuditMiddleware = async (req, res, next) => {
  res.locals.logSubscriptionChange = async (organizationId, subscriptionData) => {
    try {
      await createAuditLog(
        organizationId,
        req.user?.id,
        AuditLogActions.SUBSCRIPTION_CHANGE,
        {
          plan: subscriptionData.plan,
          previousPlan: subscriptionData.previousPlan,
          status: subscriptionData.status,
          billingCycle: subscriptionData.billingCycle,
        }
      );
    } catch (error) {
      console.error('Subscription audit logging error:', error);
    }
  };

  next();
};

/**
 * Middleware for role change audit logging
 */
const roleAuditMiddleware = async (req, res, next) => {
  res.locals.logRoleChange = async (organizationId, targetUserId, roleChange) => {
    try {
      await createAuditLog(
        organizationId,
        req.user?.id,
        AuditLogActions.ROLE_CHANGE,
        {
          targetUserId,
          newRole: roleChange.newRole,
          previousRole: roleChange.previousRole,
          targetUserEmail: roleChange.targetUserEmail,
        }
      );
    } catch (error) {
      console.error('Role change audit logging error:', error);
    }
  };

  next();
};

module.exports = {
  auditLoggingMiddleware,
  loginAuditMiddleware,
  organizationAuditMiddleware,
  subscriptionAuditMiddleware,
  roleAuditMiddleware,
};
