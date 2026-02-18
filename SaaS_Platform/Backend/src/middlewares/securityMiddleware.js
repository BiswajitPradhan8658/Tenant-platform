const prisma = require("../config/prismaClient");
const {
  createAuditLog,
  AuditLogActions,
} = require("../services/auditLogService");

/**
 * Security Middleware - Centralized security checks
 * Verifies:
 * 1. Email is verified
 * 2. Subscription is active
 * 3. User account is in good standing
 */

/**
 * Email Verification Check Middleware
 * Email verification was removed from the product.
 * Keep this middleware as a no-op to avoid touching every route file.
 */
const requireEmailVerification = async (_req, _res, next) => next();

/**
 * Active Subscription Check Middleware
 * Blocks requests from organizations without active subscriptions
 * Exception: SUPER_ADMIN can bypass
 */
const requireActiveSubscription = async (req, res, next) => {
  try {
    const organizationId = req.user?.organizationId;

    // SUPER_ADMIN can bypass subscription check
    if (req.user?.role === "SUPER_ADMIN") {
      return next();
    }

    if (!organizationId) {
      return res
        .status(400)
        .json({ message: "Organization ID not found for user" });
    }

    // Fetch subscription status
    const subscription = await prisma.subscription.findUnique({
      where: { organizationId },
      include: {
        plan: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!subscription) {
      // Log security event
      await createAuditLog(
        organizationId,
        req.user?.id,
        "Access Denied - No Subscription",
        {
          reason: "No active subscription found",
          endpoint: req.path,
          method: req.method,
          ipAddress: req.ip,
        },
      );

      return res.status(403).json({
        message: "No active subscription",
        detail: "Your organization does not have an active subscription",
        requiredAction: "subscription-required",
      });
    }

    // Check subscription status
    if (subscription.status !== "ACTIVE" && subscription.status !== "TRIAL") {
      // Log security event
      await createAuditLog(
        organizationId,
        req.user?.id,
        "Access Denied - Inactive Subscription",
        {
          reason: `Subscription status: ${subscription.status}`,
          subscriptionStatus: subscription.status,
          plan: subscription.plan?.name,
          endpoint: req.path,
          method: req.method,
          ipAddress: req.ip,
        },
      );

      return res.status(403).json({
        message: "Subscription inactive",
        detail: `Your subscription (${subscription.plan?.name} plan) is currently ${subscription.status.toLowerCase()}`,
        subscriptionStatus: subscription.status,
        requiredAction: "subscription-renewal",
      });
    }

    // Check if subscription has ended
    if (subscription.endDate && new Date() > subscription.endDate) {
      // Log security event
      await createAuditLog(
        organizationId,
        req.user?.id,
        "Access Denied - Subscription Expired",
        {
          reason: "Subscription expiration date passed",
          endDate: subscription.endDate,
          endpoint: req.path,
          method: req.method,
          ipAddress: req.ip,
        },
      );

      return res.status(403).json({
        message: "Subscription expired",
        detail: `Your subscription expired on ${subscription.endDate.toISOString().split("T")[0]}`,
        endDate: subscription.endDate,
        requiredAction: "subscription-renewal",
      });
    }

    next();
  } catch (error) {
    console.error("Subscription check error:", error);
    res
      .status(500)
      .json({ message: "Security check failed", error: error.message });
  }
};

/**
 * Combined Security Check Middleware
 * Runs all security checks in sequence
 * Requires: Email verified AND Active subscription
 */
const requireSecurityChecks = async (req, res, next) => {
  try {
    // Run email verification check
    await new Promise((resolve, reject) => {
      requireEmailVerification(req, res, (error) => {
        if (error) reject(error);
        // Check if response was already sent
        if (res.headersSent) {
          resolve(true);
        } else {
          resolve(false);
        }
      });
    }).then((finished) => {
      if (finished) return; // Response already sent

      // If email check passed, run subscription check
      return new Promise((resolve, reject) => {
        requireActiveSubscription(req, res, (error) => {
          if (error) reject(error);
          resolve(true);
        });
      });
    });

    next();
  } catch (error) {
    console.error("Security checks error:", error);
    res
      .status(500)
      .json({ message: "Security check failed", error: error.message });
  }
};

/**
 * Organization Ownership Verification
 * Ensures user belongs to the organization resource they're accessing
 */
const requireOrganizationOwnership = async (req, res, next) => {
  try {
    const userOrgId = req.user?.organizationId;
    const resourceOrgId = req.params?.organizationId;

    // SUPER_ADMIN can access any organization
    if (req.user?.role === "SUPER_ADMIN") {
      return next();
    }

    // Ensure both IDs exist
    if (!userOrgId || !resourceOrgId) {
      return res
        .status(400)
        .json({ message: "Organization information missing" });
    }

    // Check if user's organization matches resource organization
    if (userOrgId !== resourceOrgId) {
      // Log security violation
      await createAuditLog(
        userOrgId,
        req.user?.id,
        "Access Denied - Unauthorized Organization Access",
        {
          reason: "User attempted to access different organization",
          attemptedOrgId: resourceOrgId,
          userOrgId,
          endpoint: req.path,
          method: req.method,
          ipAddress: req.ip,
        },
      );

      return res.status(403).json({
        message: "Access denied",
        detail: "You do not have access to this organization",
      });
    }

    next();
  } catch (error) {
    console.error("Organization ownership check error:", error);
    res
      .status(500)
      .json({ message: "Security check failed", error: error.message });
  }
};

/**
 * Rate Limiting Check (Basic)
 * Tracks failed requests and blocks after threshold
 * Note: For production, use a dedicated rate-limiting package
 */
const requestRateLimitTracker = {};

const requireRateLimit = (maxRequests = 100, windowMs = 60000) => {
  return (req, res, next) => {
    const userId = req.user?.id;
    const now = Date.now();

    if (!requestRateLimitTracker[userId]) {
      requestRateLimitTracker[userId] = [];
    }

    // Remove old requests outside the window
    requestRateLimitTracker[userId] = requestRateLimitTracker[userId].filter(
      (timestamp) => now - timestamp < windowMs,
    );

    // Check if limit exceeded
    if (requestRateLimitTracker[userId].length >= maxRequests) {
      return res.status(429).json({
        message: "Too many requests",
        detail: `Rate limit exceeded. Please try again later.`,
        retryAfter: Math.ceil(windowMs / 1000),
      });
    }

    // Add current request
    requestRateLimitTracker[userId].push(now);
    next();
  };
};

/**
 * IP Whitelisting Check (Optional)
 * Can be configured per organization for enhanced security
 */
const requireIPWhitelist = (allowedIPs = []) => {
  return (req, res, next) => {
    // Empty whitelist means no restriction
    if (allowedIPs.length === 0) {
      return next();
    }

    const clientIP = req.ip;

    if (!allowedIPs.includes(clientIP)) {
      // Log security violation
      createAuditLog(
        req.user?.organizationId,
        req.user?.id,
        "Access Denied - IP Not Whitelisted",
        {
          reason: "Client IP not in whitelist",
          clientIP,
          endpoint: req.path,
          method: req.method,
        },
      );

      return res.status(403).json({
        message: "Access denied",
        detail: "Your IP address is not whitelisted for this organization",
      });
    }

    next();
  };
};

module.exports = {
  requireEmailVerification,
  requireActiveSubscription,
  requireSecurityChecks,
  requireOrganizationOwnership,
  requireRateLimit,
  requireIPWhitelist,
};
