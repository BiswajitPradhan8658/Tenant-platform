const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const {
  getRegionMetrics,
  getReferralMetrics,
  getDashboard
} = require('../controllers/gtmController');

/**
 * GTM (Go-To-Market) Routes
 * All routes require SUPER_ADMIN role
 */

/**
 * GET /api/gtm/region-metrics
 * Get organization metrics grouped by country and plan
 * Query params: startDate, endDate
 * Requires: SUPER_ADMIN
 */
router.get(
  '/region-metrics',
  authMiddleware,
  requireRole('SUPER_ADMIN'),
  getRegionMetrics
);

/**
 * GET /api/gtm/referrals
 * Get referral metrics grouped by country and plan
 * Query params: status (PENDING/COMPLETED/FAILED), startDate, endDate
 * Requires: SUPER_ADMIN
 */
router.get(
  '/referrals',
  authMiddleware,
  requireRole('SUPER_ADMIN'),
  getReferralMetrics
);

/**
 * GET /api/gtm/dashboard
 * Get combined GTM dashboard with summary metrics
 * Requires: SUPER_ADMIN
 */
router.get(
  '/dashboard',
  authMiddleware,
  requireRole('SUPER_ADMIN'),
  getDashboard
);

module.exports = router;
