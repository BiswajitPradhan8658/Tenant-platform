const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const { requireEmailVerification } = require('../middlewares/securityMiddleware');
const {
  generateCode,
  validateCode,
  createReferralRecord,
  getMyReferrals,
  getReceivedReferrals,
  getReferralStatistics,
  completeReward,
  failReward,
  getReferralDetails
} = require('../controllers/referralController');

/**
 * User Routes - View referrals and statistics
 */

/**
 * POST /api/referrals/generate
 * Generate a new referral code for current organization
 * Requires: Authentication
 */
router.post(
  '/generate',
  authMiddleware,
  generateCode
);

/**
 * GET /api/referrals/validate/:code
 * Validate a referral code
 * Requires: Authentication
 */
router.get(
  '/validate/:code',
  authMiddleware,
  validateCode
);

/**
 * GET /api/referrals/:code
 * Get referral details by code
 * Requires: Authentication
 */
router.get(
  '/:code',
  authMiddleware,
  getReferralDetails
);

/**
 * GET /api/referrals/made
 * Get referrals made by current organization
 * Requires: Authentication
 * Query: limit, offset, status
 */
router.get(
  '/made',
  authMiddleware,
  getMyReferrals
);

/**
 * GET /api/referrals/received
 * Get referrals received by current organization
 * Requires: Authentication
 * Query: limit, offset, status
 */
router.get(
  '/received',
  authMiddleware,
  getReceivedReferrals
);

/**
 * GET /api/referrals/stats
 * Get referral statistics for current organization
 * Requires: Authentication
 */
router.get(
  '/stats',
  authMiddleware,
  getReferralStatistics
);

/**
 * Admin Routes - Manage referrals
 * Requires: Authentication, Email Verification, Admin Role
 */

/**
 * POST /api/referrals/create
 * Create referral between two organizations
 * Requires: Authentication, Admin role
 * Body: { referredOrganizationId }
 */
router.post(
  '/create',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  createReferralRecord
);

/**
 * POST /api/referrals/:code/complete
 * Complete/claim referral reward
 * Requires: Authentication, Admin role
 */
router.post(
  '/:code/complete',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  completeReward
);

/**
 * POST /api/referrals/:code/fail
 * Mark referral as failed/cancelled
 * Requires: Authentication, Admin role
 * Body: { reason }
 */
router.post(
  '/:code/fail',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  failReward
);

module.exports = router;
