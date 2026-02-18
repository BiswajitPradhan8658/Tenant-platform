const express = require('express');
const router = express.Router({ mergeParams: true });
const authMiddleware = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const { requireEmailVerification } = require('../middlewares/securityMiddleware');
const {
  getAuditLogs,
  getAuditLogsByActionType,
  getAuditLogStats,
} = require('../controllers/auditLogController');

/**
 * GET /api/organizations/:organizationId/audit-logs
 * Get all audit logs for an organization
 * Requires: Authentication, email verification, and Admin or higher role
 * Query params: action, skip, take
 */
router.get(
  '/organizations/:organizationId/audit-logs',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  getAuditLogs
);

/**
 * GET /api/organizations/:organizationId/audit-logs/action/:actionType
 * Get audit logs filtered by action type
 * Requires: Authentication, email verification, and Admin or higher role
 * Query params: skip, take
 */
router.get(
  '/organizations/:organizationId/audit-logs/action/:actionType',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  getAuditLogsByActionType
);

/**
 * GET /api/organizations/:organizationId/audit-logs/stats
 * Get audit log statistics for an organization
 * Requires: Authentication, email verification, and Admin or higher role
 */
router.get(
  '/organizations/:organizationId/audit-logs/stats',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  getAuditLogStats
);

module.exports = router;
