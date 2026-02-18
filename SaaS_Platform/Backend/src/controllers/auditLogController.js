const {
  getOrganizationAuditLogs,
  getAuditLogsByAction,
} = require('../services/auditLogService');
const prisma = require('../config/prismaClient');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Get audit logs for an organization
 * Query params:
 * - action: Filter by action type
 * - skip: Pagination skip
 * - take: Pagination take (default 50)
 */
const getAuditLogs = asyncHandler(async (req, res) => {
  const { organizationId } = req.params;
  const { action, skip = 0, take = 50 } = req.query;

  // Verify user belongs to this organization
  if (req.user.organizationId !== organizationId && req.user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ message: 'Access denied' });
  }

  const logs = await getOrganizationAuditLogs(organizationId, {
    action: action || null,
    skip: parseInt(skip),
    take: parseInt(take),
  });

  res.status(200).json({
    message: 'Audit logs retrieved successfully',
    logs,
    count: logs.length,
  });
});

/**
 * Get audit logs by action type
 */
const getAuditLogsByActionType = asyncHandler(async (req, res) => {
  const { organizationId, actionType } = req.params;
  const { skip = 0, take = 50 } = req.query;

  // Verify user belongs to this organization
  if (req.user.organizationId !== organizationId && req.user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ message: 'Access denied' });
  }

  const logs = await getAuditLogsByAction(organizationId, actionType, {
    skip: parseInt(skip),
    take: parseInt(take),
  });

  res.status(200).json({
    message: `Audit logs for action "${actionType}" retrieved successfully`,
    logs,
    count: logs.length,
  });
});

/**
 * Get audit log statistics for an organization
 */
const getAuditLogStats = asyncHandler(async (req, res) => {
  const { organizationId } = req.params;

  // Verify user belongs to this organization
  if (req.user.organizationId !== organizationId && req.user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ message: 'Access denied' });
  }

  // Get total logs
  const totalLogs = await prisma.auditLog.count({
    where: { organizationId },
  });

  // Get logs by action type
  const logsByAction = await prisma.auditLog.groupBy({
    by: ['action'],
    where: { organizationId },
    _count: true,
  });

  // Get logs from last 24 hours
  const last24Hours = new Date();
  last24Hours.setHours(last24Hours.getHours() - 24);

  const logsLast24Hours = await prisma.auditLog.count({
    where: {
      organizationId,
      createdAt: {
        gte: last24Hours,
      },
    },
  });

  // Get most active users
  const topUsers = await prisma.auditLog.groupBy({
    by: ['userId'],
    where: {
      organizationId,
      userId: { not: null },
    },
    _count: true,
    orderBy: {
      _count: {
        userId: 'desc',
      },
    },
    take: 5,
  });

  res.status(200).json({
    message: 'Audit log statistics retrieved successfully',
    stats: {
      totalLogs,
      logsLast24Hours,
      logsByAction,
      topActiveUsers: topUsers.length,
    },
  });
});

module.exports = {
  getAuditLogs,
  getAuditLogsByActionType,
  getAuditLogStats,
};
