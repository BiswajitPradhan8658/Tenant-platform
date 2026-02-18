const prisma = require("../config/prismaClient");
const asyncHandler = require("../utils/asyncHandler");
const trustService = require("../services/trustService");

/**
 * Trust Controller
 * Handles trust and security-related endpoints
 * Provides insights into platform security and activity monitoring
 */

/**
 * GET /api/trust/activity-logs
 * Get activity logs for organization (paginated)
 * Query params: skip, take, action, startDate, endDate
 * Requires: ADMIN or SUPER_ADMIN role
 */
const getActivityLogs = asyncHandler(async (req, res) => {
  const organizationId = req.user?.organizationId;
  const userId = req.user?.id;
  const { skip = 0, take = 25, action, startDate, endDate } = req.query;

  // Validate organization ID
  if (!organizationId) {
    return res.status(400).json({ message: "Organization ID not found" });
  }

  // Build filter conditions
  const where = {
    organizationId,
  };

  // Filter by action if provided
  if (action) {
    where.action = action;
  }

  // Filter by date range if provided
  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) {
      where.createdAt.gte = new Date(startDate);
    }
    if (endDate) {
      where.createdAt.lte = new Date(endDate);
    }
  }

  try {
    // Get total count for pagination
    const totalCount = await prisma.auditLog.count({ where });

    // Get paginated logs
    const logs = await prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: parseInt(skip),
      take: parseInt(take),
      select: {
        id: true,
        action: true,
        metadata: true,
        createdAt: true,
        userId: true,
      },
    });

    // Enrich logs with user information
    const enrichedLogs = await Promise.all(
      logs.map(async (log) => {
        let userName = "System";
        if (log.userId) {
          const user = await prisma.user.findUnique({
            where: { id: log.userId },
            select: { name: true, email: true },
          });
          userName = user?.name || user?.email || "Unknown User";
        }

        return {
          ...log,
          userName,
          timestamp: log.createdAt.toISOString(),
        };
      }),
    );

    res.status(200).json({
      message: "Activity logs retrieved successfully",
      logs: enrichedLogs,
      pagination: {
        skip: parseInt(skip),
        take: parseInt(take),
        total: totalCount,
        pages: Math.ceil(totalCount / parseInt(take)),
      },
    });
  } catch (error) {
    console.error("Error fetching activity logs:", error);
    res
      .status(500)
      .json({ message: "Failed to fetch activity logs", error: error.message });
  }
});

/**
 * GET /api/trust/security-status
 * Get security status of organization
 * Returns: Email verification stats, subscription status, user security metrics
 * Requires: ADMIN or SUPER_ADMIN role
 */
const getSecurityStatus = asyncHandler(async (req, res) => {
  const organizationId = req.user?.organizationId;

  // Validate organization ID
  if (!organizationId) {
    return res.status(400).json({ message: "Organization ID not found" });
  }

  try {
    // Get organization
    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
      include: {
        users: {
          select: {
            id: true,
            email: true,
            emailVerified: true,
            role: true,
            createdAt: true,
          },
        },
      },
    });

    if (!organization) {
      return res.status(404).json({ message: "Organization not found" });
    }

    // Get subscription status
    const subscription = await prisma.subscription.findUnique({
      where: { organizationId },
      include: {
        plan: {
          select: {
            name: true,
            maxUsers: true,
          },
        },
      },
    });

    // Calculate email verification stats
    const totalUsers = organization.users.length;
    const verifiedUsers = organization.users.filter(
      (u) => u.emailVerified,
    ).length;
    const unverifiedUsers = totalUsers - verifiedUsers;
    const verificationRate =
      totalUsers > 0 ? Math.round((verifiedUsers / totalUsers) * 100) : 0;

    // Calculate user roles distribution
    const roleDistribution = {
      SUPER_ADMIN: organization.users.filter((u) => u.role === "SUPER_ADMIN")
        .length,
      ADMIN: organization.users.filter((u) => u.role === "ADMIN").length,
      STAFF: organization.users.filter((u) => u.role === "STAFF").length,
      USER: organization.users.filter((u) => u.role === "USER").length,
    };

    // Get recent activity count (last 24 hours)
    const last24Hours = new Date();
    last24Hours.setHours(last24Hours.getHours() - 24);

    const recentActivityCount = await prisma.auditLog.count({
      where: {
        organizationId,
        createdAt: { gte: last24Hours },
      },
    });

    // Get security events in last 24 hours
    const securityEventCount = await prisma.auditLog.count({
      where: {
        organizationId,
        createdAt: { gte: last24Hours },
        action: {
          in: [
            "Access Denied - Email Not Verified",
            "Access Denied - Inactive Subscription",
            "Access Denied - Unauthorized Organization Access",
            "Access Denied - IP Not Whitelisted",
          ],
        },
      },
    });

    // Determine overall security status
    let securityStatus = "GOOD";
    const issues = [];

    if (verificationRate < 80) {
      securityStatus = "WARNING";
      issues.push(
        `${unverifiedUsers} users have unverified emails (verification rate: ${verificationRate}%)`,
      );
    }

    if (!subscription || subscription.status !== "ACTIVE") {
      securityStatus = "CRITICAL";
      issues.push("Organization does not have an active subscription");
    }

    if (securityEventCount > 10) {
      securityStatus = "WARNING";
      issues.push(
        `${securityEventCount} security events detected in last 24 hours`,
      );
    }

    if (roleDistribution.SUPER_ADMIN > 1) {
      issues.push(
        `${roleDistribution.SUPER_ADMIN} users have SUPER_ADMIN role (consider limiting)`,
      );
    }

    res.status(200).json({
      message: "Security status retrieved successfully",
      status: {
        overallStatus: securityStatus,
        issues,
        timestamp: new Date().toISOString(),
      },
      emailVerification: {
        totalUsers,
        verifiedUsers,
        unverifiedUsers,
        verificationRate: `${verificationRate}%`,
      },
      subscription: subscription
        ? {
            plan: subscription.plan?.name,
            status: subscription.status,
            maxUsers: subscription.plan?.maxUsers,
            startDate: subscription.startDate.toISOString(),
            endDate: subscription.endDate
              ? subscription.endDate.toISOString()
              : null,
          }
        : {
            plan: null,
            status: "NONE",
            maxUsers: 0,
            startDate: null,
            endDate: null,
          },
      users: {
        total: totalUsers,
        roleDistribution,
        recentJoinedCount: organization.users.filter(
          (u) => new Date() - u.createdAt < 7 * 24 * 60 * 60 * 1000,
        ).length,
      },
      activity: {
        recentActivityCount,
        securityEventCount,
        period: "24h",
      },
    });
  } catch (error) {
    console.error("Error fetching security status:", error);
    res.status(500).json({
      message: "Failed to fetch security status",
      error: error.message,
    });
  }
});

/**
 * GET /api/trust/activity-logs/export
 * Export activity logs as JSON
 * Query params: format (json/csv), action, startDate, endDate
 * Requires: ADMIN or SUPER_ADMIN role
 */
const exportActivityLogs = asyncHandler(async (req, res) => {
  const organizationId = req.user?.organizationId;
  const { format = "json", action, startDate, endDate } = req.query;

  // Validate organization ID
  if (!organizationId) {
    return res.status(400).json({ message: "Organization ID not found" });
  }

  try {
    // Build filter
    const where = { organizationId };
    if (action) where.action = action;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    // Get all logs for export
    const logs = await prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        action: true,
        metadata: true,
        createdAt: true,
        userId: true,
      },
    });

    if (format === "csv") {
      // Convert to CSV format
      const csvHeader = [
        "ID",
        "Action",
        "User ID",
        "Timestamp",
        "Details",
      ].join(",");
      const csvRows = logs.map((log) => [
        log.id,
        `"${log.action}"`,
        log.userId || "System",
        log.createdAt.toISOString(),
        `"${JSON.stringify(log.metadata).replace(/"/g, '""')}"`,
      ]);

      const csv = [csvHeader, ...csvRows.map((row) => row.join(","))].join(
        "\n",
      );

      res.setHeader("Content-Type", "text/csv");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="activity-logs.csv"',
      );
      res.send(csv);
    } else {
      // JSON format
      res.setHeader("Content-Type", "application/json");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="activity-logs.json"',
      );
      res.json({
        exported: new Date().toISOString(),
        organizationId,
        totalRecords: logs.length,
        logs,
      });
    }
  } catch (error) {
    console.error("Error exporting activity logs:", error);
    res.status(500).json({
      message: "Failed to export activity logs",
      error: error.message,
    });
  }
});

// ============================================
// CASE STUDY ENDPOINTS
// ============================================

/**
 * GET /api/trust/case-studies
 * Get all case studies (public)
 */
const getAllCaseStudies = asyncHandler(async (req, res) => {
  const { industryTypeId, country, isFeatured, page, limit } = req.query;

  const result = await trustService.getAllCaseStudies({
    industryTypeId,
    country,
    isPublic: true,
    isFeatured: isFeatured === "true" ? true : undefined,
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 20,
  });

  res.json(result);
});

/**
 * GET /api/trust/case-studies/:id
 * Get case study by ID
 */
const getCaseStudyById = asyncHandler(async (req, res) => {
  const caseStudy = await trustService.getCaseStudyById(req.params.id);

  if (!caseStudy) {
    return res.status(404).json({ message: "Case study not found" });
  }

  res.json(caseStudy);
});

/**
 * GET /api/trust/case-studies/slug/:slug
 * Get case study by slug
 */
const getCaseStudyBySlug = asyncHandler(async (req, res) => {
  const caseStudy = await trustService.getCaseStudyBySlug(req.params.slug);

  if (!caseStudy) {
    return res.status(404).json({ message: "Case study not found" });
  }

  res.json(caseStudy);
});

/**
 * POST /api/trust/case-studies
 * Create a case study
 */
const createCaseStudy = asyncHandler(async (req, res) => {
  const caseStudy = await trustService.createCaseStudy(req.body);
  res.status(201).json(caseStudy);
});

/**
 * PUT /api/trust/case-studies/:id
 * Update a case study
 */
const updateCaseStudy = asyncHandler(async (req, res) => {
  const caseStudy = await trustService.updateCaseStudy(req.params.id, req.body);
  res.json(caseStudy);
});

/**
 * DELETE /api/trust/case-studies/:id
 * Delete a case study
 */
const deleteCaseStudy = asyncHandler(async (req, res) => {
  await trustService.deleteCaseStudy(req.params.id);
  res.json({ message: "Case study deleted successfully" });
});

/**
 * POST /api/trust/case-studies/:id/publish
 * Publish a case study
 */
const publishCaseStudy = asyncHandler(async (req, res) => {
  const caseStudy = await trustService.publishCaseStudy(req.params.id);
  res.json(caseStudy);
});

// ============================================
// SOCIAL PROOF ENDPOINTS
// ============================================

/**
 * GET /api/trust/social-proof/:country
 * Get social proof by country
 */
const getSocialProofByCountry = asyncHandler(async (req, res) => {
  const proof = await trustService.getSocialProofByCountry(req.params.country);

  if (!proof) {
    return res
      .status(404)
      .json({ message: "Social proof not found for this country" });
  }

  res.json(proof);
});

/**
 * GET /api/trust/social-proof
 * Get all social proofs
 */
const getAllSocialProofs = asyncHandler(async (req, res) => {
  const proofs = await trustService.getAllSocialProofs();
  res.json(proofs);
});

/**
 * GET /api/trust/social-proof/global
 * Get global social proof stats
 */
const getGlobalSocialProof = asyncHandler(async (req, res) => {
  const stats = await trustService.getGlobalSocialProof();
  res.json(stats);
});

/**
 * PUT /api/trust/social-proof/:country
 * Update social proof
 */
const updateSocialProof = asyncHandler(async (req, res) => {
  const proof = await trustService.updateSocialProof(
    req.params.country,
    req.body,
  );
  res.json(proof);
});

module.exports = {
  getActivityLogs,
  getSecurityStatus,
  exportActivityLogs,
  // Case Study endpoints
  getAllCaseStudies,
  getCaseStudyById,
  getCaseStudyBySlug,
  createCaseStudy,
  updateCaseStudy,
  deleteCaseStudy,
  publishCaseStudy,
  // Social Proof endpoints
  getSocialProofByCountry,
  getAllSocialProofs,
  getGlobalSocialProof,
  updateSocialProof,
};
