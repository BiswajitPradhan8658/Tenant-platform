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
 * GET /api/referrals/made
 * Get referrals made by current organization
 * Requires: Authentication
 * Query: limit, offset, status
 * NOTE: Must come BEFORE /:code route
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
 * NOTE: Must come BEFORE /:code route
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
 * NOTE: Must come BEFORE /:code route
 */
router.get(
  '/stats',
  authMiddleware,
  getReferralStatistics
);

/**
 * GET /api/referrals/validate/:code
 * Validate a referral code
 * Requires: Authentication
 * NOTE: Must come BEFORE /:code to avoid route param collision
 */
router.get(
  '/validate/:code',
  authMiddleware,
  validateCode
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
 * NOTE: Must come BEFORE /:code route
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
 * NOTE: Must come BEFORE generic /:code route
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
 * NOTE: Must come BEFORE generic /:code route
 */
router.post(
  '/:code/fail',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  failReward
);

/**
 * GET /api/referrals/:code
 * Get referral details by code
 * Requires: Authentication
 * NOTE: This GENERIC route must come LAST after all specific /:code/* routes
 */
router.get(
  '/:code',
  authMiddleware,
  getReferralDetails
);

module.exports = router;
