const prisma = require('../config/prismaClient');

/**
 * Service for managing audit logs
 * Tracks all important actions in the system
 */

const AuditLogActions = {
  LOGIN: 'Login',
  LOGOUT: 'Logout',
  ORGANIZATION_UPDATE: 'Organization update',
  ORGANIZATION_CREATE: 'Organization create',
  ORGANIZATION_DELETE: 'Organization delete',
  SUBSCRIPTION_CHANGE: 'Subscription change',
  ROLE_CHANGE: 'Role change',
  USER_CREATE: 'User create',
  USER_UPDATE: 'User update',
  USER_DELETE: 'User delete',
  PARTNER_CREATE: 'Partner create',
  PARTNER_UPDATE: 'Partner update',
  EMAIL_VERIFICATION: 'Email verification',
  REFERRAL_CODE_GENERATED: 'Referral code generated',
  REFERRAL_CREATED: 'Referral created',
  REFERRAL_USED: 'Referral used in registration',
  REFERRAL_REWARD_COMPLETED: 'Referral reward completed',
  REFERRAL_REWARD_FAILED: 'Referral reward failed',
  FEATURE_FLAG_ACCESS: 'Feature flag access',
};

/**
 * Create an audit log entry
 * @param {string} organizationId - Organization UUID
 * @param {string} userId - User UUID (optional)
 * @param {string} action - Action type from AuditLogActions
 * @param {object} metadata - Additional context about the action
 * @returns {Promise<object>} Created audit log entry
 */
const createAuditLog = async (organizationId, userId, action, metadata = {}) => {
  try {
    const auditLog = await prisma.auditLog.create({
      data: {
        organizationId,
        userId: userId || null,
        action,
        metadata: {
          ...metadata,
          timestamp: new Date().toISOString(),
        },
      },
    });
    return auditLog;
  } catch (error) {
    console.error('Error creating audit log:', error);
    // Don't throw error - audit logging should not break main operations
    return null;
  }
};

/**
 * Get audit logs for an organization
 * @param {string} organizationId - Organization UUID
 * @param {object} options - Filter options
 * @returns {Promise<array>} Array of audit logs
 */
const getOrganizationAuditLogs = async (
  organizationId,
  options = { skip: 0, take: 50, action: null }
) => {
  try {
    const where = { organizationId };
    
    if (options.action) {
      where.action = options.action;
    }

    const logs = await prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: options.skip || 0,
      take: options.take || 50,
    });

    return logs;
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    return [];
  }
};

/**
 * Get audit logs for a specific user
 * @param {string} userId - User UUID
 * @returns {Promise<array>} Array of audit logs for the user
 */
const getUserAuditLogs = async (userId, options = { skip: 0, take: 50 }) => {
  try {
    const logs = await prisma.auditLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip: options.skip || 0,
      take: options.take || 50,
    });

    return logs;
  } catch (error) {
    console.error('Error fetching user audit logs:', error);
    return [];
  }
};

/**
 * Get audit logs by action type
 * @param {string} organizationId - Organization UUID
 * @param {string} action - Action type
 * @param {object} options - Filter options
 * @returns {Promise<array>} Array of audit logs
 */
const getAuditLogsByAction = async (
  organizationId,
  action,
  options = { skip: 0, take: 50 }
) => {
  try {
    const logs = await prisma.auditLog.findMany({
      where: {
        organizationId,
        action,
      },
      orderBy: { createdAt: 'desc' },
      skip: options.skip || 0,
      take: options.take || 50,
    });

    return logs;
  } catch (error) {
    console.error('Error fetching audit logs by action:', error);
    return [];
  }
};

/**
 * Delete old audit logs (older than specified days)
 * @param {number} days - Delete logs older than this many days
 * @returns {Promise<number>} Number of deleted logs
 */
const deleteOldAuditLogs = async (days = 90) => {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const result = await prisma.auditLog.deleteMany({
      where: {
        createdAt: {
          lt: cutoffDate,
        },
      },
    });

    return result.count;
  } catch (error) {
    console.error('Error deleting old audit logs:', error);
    return 0;
  }
};

module.exports = {
  AuditLogActions,
  createAuditLog,
  getOrganizationAuditLogs,
  getUserAuditLogs,
  getAuditLogsByAction,
  deleteOldAuditLogs,
};
