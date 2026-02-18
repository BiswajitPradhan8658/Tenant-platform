const asyncHandler = require('../utils/asyncHandler');
const {
  generateReferralCode,
  getReferralByCode,
  validateReferralCode,
  getReferralsByReferrer,
  getReferralsReceived,
  completeReferralReward,
  failReferralReward,
  getReferralStats,
  createReferral
} = require('../services/referralService');
const { createAuditLog, AuditLogActions } = require('../services/auditLogService');
const prisma = require('../config/prismaClient');

/**
 * Referral Controller
 * Manages referral operations and tracking
 */

/**
 * Generate a referral code for organization
 * POST /api/referrals/generate
 * Requires: Authentication
 */
const generateCode = asyncHandler(async (req, res) => {
  try {
    const organizationId = req.user.organizationId;

    if (!organizationId) {
      return res.status(400).json({ message: 'Organization ID not found' });
    }

    const referralCode = await generateReferralCode(organizationId);

    // Log referral code generation
    await createAuditLog(organizationId, req.user.id, AuditLogActions.REFERRAL_CODE_GENERATED, {
      referralCode,
      organizationId
    });

    res.status(201).json({
      message: 'Referral code generated successfully',
      referralCode,
      organizationId,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error generating referral code:', error);
    res.status(500).json({ message: 'Failed to generate referral code', error: error.message });
  }
});

/**
 * Validate a referral code
 * GET /api/referrals/validate/:code
 * Requires: Authentication
 */
const validateCode = asyncHandler(async (req, res) => {
  try {
    const { code } = req.params;

    if (!code) {
      return res.status(400).json({ message: 'Referral code is required' });
    }

    const validation = await validateReferralCode(code);

    res.status(200).json({
      ...validation,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error validating referral code:', error);
    res.status(500).json({ message: 'Failed to validate referral code', error: error.message });
  }
});

/**
 * Get or create referral between two organizations
 * POST /api/referrals/create
 * Requires: Authentication, Admin role
 * Body: { referredOrganizationId }
 */
const createReferralRecord = asyncHandler(async (req, res) => {
  try {
    const { referredOrganizationId } = req.body;
    const referrerOrganizationId = req.user.organizationId;

    if (!referredOrganizationId) {
      return res.status(400).json({ message: 'Referred organization ID is required' });
    }

    if (referrerOrganizationId === referredOrganizationId) {
      return res.status(400).json({ message: 'Cannot create self-referrals' });
    }

    // Verify both organizations exist
    const [referrerOrg, referredOrg] = await Promise.all([
      prisma.organization.findUnique({ where: { id: referrerOrganizationId } }),
      prisma.organization.findUnique({ where: { id: referredOrganizationId } })
    ]);

    if (!referrerOrg) {
      return res.status(404).json({ message: 'Referrer organization not found' });
    }

    if (!referredOrg) {
      return res.status(404).json({ message: 'Referred organization not found' });
    }

    const result = await createReferral(referrerOrganizationId, referredOrganizationId);

    if (!result.success) {
      return res.status(400).json(result);
    }

    // Log referral creation
    await createAuditLog(referrerOrganizationId, req.user.id, AuditLogActions.REFERRAL_CREATED, {
      referralCode: result.referral.referralCode,
      referredOrganizationId
    });

    res.status(201).json(result);
  } catch (error) {
    console.error('Error creating referral:', error);
    res.status(500).json({ message: 'Failed to create referral', error: error.message });
  }
});

/**
 * Get referrals made by current organization
 * GET /api/referrals/made
 * Requires: Authentication
 * Query params: limit, offset, status (PENDING/COMPLETED/FAILED)
 */
const getMyReferrals = asyncHandler(async (req, res) => {
  try {
    const organizationId = req.user.organizationId;
    const { limit = 10, offset = 0, status } = req.query;

    const result = await getReferralsByReferrer(organizationId, {
      limit: parseInt(limit),
      offset: parseInt(offset),
      status
    });

    res.status(200).json({
      message: 'Referrals retrieved successfully',
      ...result
    });
  } catch (error) {
    console.error('Error fetching referrals:', error);
    res.status(500).json({ message: 'Failed to fetch referrals', error: error.message });
  }
});

/**
 * Get referrals received by current organization
 * GET /api/referrals/received
 * Requires: Authentication
 * Query params: limit, offset, status
 */
const getReceivedReferrals = asyncHandler(async (req, res) => {
  try {
    const organizationId = req.user.organizationId;
    const { limit = 10, offset = 0, status } = req.query;

    const result = await getReferralsReceived(organizationId, {
      limit: parseInt(limit),
      offset: parseInt(offset),
      status
    });

    res.status(200).json({
      message: 'Received referrals retrieved successfully',
      ...result
    });
  } catch (error) {
    console.error('Error fetching received referrals:', error);
    res.status(500).json({ message: 'Failed to fetch received referrals', error: error.message });
  }
});

/**
 * Get referral statistics
 * GET /api/referrals/stats
 * Requires: Authentication
 */
const getReferralStatistics = asyncHandler(async (req, res) => {
  try {
    const organizationId = req.user.organizationId;

    const stats = await getReferralStats(organizationId);

    res.status(200).json({
      message: 'Referral statistics retrieved successfully',
      organizationId,
      stats,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching referral stats:', error);
    res.status(500).json({ message: 'Failed to fetch statistics', error: error.message });
  }
});

/**
 * Complete referral reward
 * POST /api/referrals/:code/complete
 * Requires: Authentication, Admin role
 */
const completeReward = asyncHandler(async (req, res) => {
  try {
    const { code } = req.params;

    if (!code) {
      return res.status(400).json({ message: 'Referral code is required' });
    }

    const referral = await getReferralByCode(code);
    if (!referral) {
      return res.status(404).json({ message: 'Referral not found' });
    }

    // Verify requester is the referrer
    if (referral.referrerOrganizationId !== req.user.organizationId && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized to complete this referral' });
    }

    const result = await completeReferralReward(code);

    // Log reward completion
    await createAuditLog(req.user.organizationId, req.user.id, AuditLogActions.REFERRAL_REWARD_COMPLETED, {
      referralCode: code,
      referredOrganizationId: referral.referredOrganizationId
    });

    res.status(200).json(result);
  } catch (error) {
    console.error('Error completing referral reward:', error);
    res.status(500).json({ message: 'Failed to complete referral reward', error: error.message });
  }
});

/**
 * Fail referral reward
 * POST /api/referrals/:code/fail
 * Requires: Authentication, Admin role
 * Body: { reason }
 */
const failReward = asyncHandler(async (req, res) => {
  try {
    const { code } = req.params;
    const { reason } = req.body;

    if (!code) {
      return res.status(400).json({ message: 'Referral code is required' });
    }

    const referral = await getReferralByCode(code);
    if (!referral) {
      return res.status(404).json({ message: 'Referral not found' });
    }

    // Verify requester is the referrer
    if (referral.referrerOrganizationId !== req.user.organizationId && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized to fail this referral' });
    }

    const result = await failReferralReward(code, reason);

    // Log reward failure
    await createAuditLog(req.user.organizationId, req.user.id, AuditLogActions.REFERRAL_REWARD_FAILED, {
      referralCode: code,
      referredOrganizationId: referral.referredOrganizationId,
      reason
    });

    res.status(200).json(result);
  } catch (error) {
    console.error('Error failing referral reward:', error);
    res.status(500).json({ message: 'Failed to fail referral reward', error: error.message });
  }
});

/**
 * Get referral details by code
 * GET /api/referrals/:code
 * Requires: Authentication
 */
const getReferralDetails = asyncHandler(async (req, res) => {
  try {
    const { code } = req.params;

    if (!code) {
      return res.status(400).json({ message: 'Referral code is required' });
    }

    const referral = await getReferralByCode(code);

    if (!referral) {
      return res.status(404).json({ message: 'Referral not found' });
    }

    // Check authorization - must be referrer or referred
    if (
      referral.referrerOrganizationId !== req.user.organizationId &&
      referral.referredOrganizationId !== req.user.organizationId &&
      req.user.role !== 'ADMIN'
    ) {
      return res.status(403).json({ message: 'Not authorized to view this referral' });
    }

    res.status(200).json({
      message: 'Referral details retrieved successfully',
      referral
    });
  } catch (error) {
    console.error('Error fetching referral details:', error);
    res.status(500).json({ message: 'Failed to fetch referral details', error: error.message });
  }
});

module.exports = {
  generateCode,
  validateCode,
  createReferralRecord,
  getMyReferrals,
  getReceivedReferrals,
  getReferralStatistics,
  completeReward,
  failReward,
  getReferralDetails
};
