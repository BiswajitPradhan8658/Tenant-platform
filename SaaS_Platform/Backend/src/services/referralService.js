const prisma = require('../config/prismaClient');
const crypto = require('crypto');

/**
 * Referral Service
 * Manages referral tracking, code generation, and reward processing
 */

/**
 * Generate a unique referral code
 * Format: REF-ORG{organizationId sliced}-TIMESTAMP-RANDOM
 * Example: REF-550E8400-1708020000-A1B2
 * 
 * @param {string} organizationId - Organization ID for referrer
 * @returns {Promise<string>} Unique referral code
 */
const generateReferralCode = async (organizationId) => {
  try {
    let referralCode;
    let isUnique = false;
    
    // Generate unique code with retry logic
    while (!isUnique) {
      const timestamp = Math.floor(Date.now() / 1000).toString(16); // Hex timestamp
      const randomPart = crypto.randomBytes(2).toString('hex').toUpperCase();
      const orgPart = organizationId.substring(0, 8).toUpperCase();
      
      referralCode = `REF-${orgPart}-${timestamp}-${randomPart}`;
      
      // Check if code already exists
      const existing = await prisma.referral.findUnique({
        where: { referralCode }
      });
      
      isUnique = !existing;
    }
    
    return referralCode;
  } catch (error) {
    console.error('Error generating referral code:', error);
    throw error;
  }
};

/**
 * Create a referral record
 * @param {string} referrerOrganizationId - Organization making the referral
 * @param {string} referredOrganizationId - Organization being referred
 * @returns {Promise<object>} Created referral record
 */
const createReferral = async (referrerOrganizationId, referredOrganizationId) => {
  try {
    // Prevent self-referrals
    if (referrerOrganizationId === referredOrganizationId) {
      throw new Error('An organization cannot refer itself');
    }

    // Check if referral already exists
    const existingReferral = await prisma.referral.findUnique({
      where: {
        referrerOrganizationId_referredOrganizationId: {
          referrerOrganizationId,
          referredOrganizationId
        }
      }
    });

    if (existingReferral) {
      return {
        success: false,
        message: 'Referral already exists between these organizations',
        referral: existingReferral
      };
    }

    // Generate unique referral code
    const referralCode = await generateReferralCode(referrerOrganizationId);

    // Create referral record
    const referral = await prisma.referral.create({
      data: {
        referralCode,
        referrerOrganizationId,
        referredOrganizationId,
        rewardStatus: 'PENDING'
      }
    });

    return {
      success: true,
      message: 'Referral created successfully',
      referral
    };
  } catch (error) {
    console.error('Error creating referral:', error);
    throw error;
  }
};

/**
 * Get referral by code
 * @param {string} referralCode - Referral code to look up
 * @returns {Promise<object>} Referral record or null
 */
const getReferralByCode = async (referralCode) => {
  try {
    const referral = await prisma.referral.findUnique({
      where: { referralCode },
      include: {
        referrerOrganization: { select: { id: true, name: true } },
        referredOrganization: { select: { id: true, name: true } }
      }
    });

    return referral;
  } catch (error) {
    console.error('Error fetching referral by code:', error);
    return null;
  }
};

/**
 * Validate referral code - check if it exists and is valid
 * @param {string} referralCode - Code to validate
 * @returns {Promise<object>} Validation result with referrer info
 */
const validateReferralCode = async (referralCode) => {
  try {
    if (!referralCode || typeof referralCode !== 'string') {
      return {
        valid: false,
        message: 'Invalid referral code format'
      };
    }

    const referral = await getReferralByCode(referralCode);

    if (!referral) {
      return {
        valid: false,
        message: 'Referral code not found'
      };
    }

    return {
      valid: true,
      message: 'Referral code is valid',
      referrerId: referral.referrerOrganizationId,
      referrerName: referral.referrerOrganization.name,
      rewardStatus: referral.rewardStatus
    };
  } catch (error) {
    console.error('Error validating referral code:', error);
    return {
      valid: false,
      message: 'Error validating referral code'
    };
  }
};

/**
 * Get referrals made by an organization
 * @param {string} organizationId - Organization ID
 * @param {object} options - Query options (limit, offset, status)
 * @returns {Promise<object>} Referral records
 */
const getReferralsByReferrer = async (organizationId, options = {}) => {
  try {
    const { limit = 10, offset = 0, status } = options;

    const where = { referrerOrganizationId: organizationId };
    if (status) {
      where.rewardStatus = status;
    }

    const referrals = await prisma.referral.findMany({
      where,
      include: {
        referredOrganization: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    });

    const total = await prisma.referral.count({ where });

    return {
      referrals,
      total,
      limit,
      offset
    };
  } catch (error) {
    console.error('Error fetching referrer referrals:', error);
    throw error;
  }
};

/**
 * Get referrals received by an organization (who referred this org)
 * @param {string} organizationId - Organization ID
 * @param {object} options - Query options
 * @returns {Promise<object>} Referral records
 */
const getReferralsReceived = async (organizationId, options = {}) => {
  try {
    const { limit = 10, offset = 0, status } = options;

    const where = { referredOrganizationId: organizationId };
    if (status) {
      where.rewardStatus = status;
    }

    const referrals = await prisma.referral.findMany({
      where,
      include: {
        referrerOrganization: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    });

    const total = await prisma.referral.count({ where });

    return {
      referrals,
      total,
      limit,
      offset
    };
  } catch (error) {
    console.error('Error fetching received referrals:', error);
    throw error;
  }
};

/**
 * Complete referral reward (e.g., when referred org meets conditions)
 * @param {string} referralCode - Referral code
 * @returns {Promise<object>} Updated referral
 */
const completeReferralReward = async (referralCode) => {
  try {
    const referral = await prisma.referral.update({
      where: { referralCode },
      data: { rewardStatus: 'COMPLETED' }
    });

    return {
      success: true,
      message: 'Referral reward completed',
      referral
    };
  } catch (error) {
    console.error('Error completing referral reward:', error);
    throw error;
  }
};

/**
 * Fail referral (e.g., referred org cancelled before meeting conditions)
 * @param {string} referralCode - Referral code
 * @param {string} reason - Reason for failure
 * @returns {Promise<object>} Updated referral
 */
const failReferralReward = async (referralCode, reason = '') => {
  try {
    const referral = await prisma.referral.update({
      where: { referralCode },
      data: { rewardStatus: 'FAILED' }
    });

    return {
      success: true,
      message: 'Referral marked as failed',
      reason,
      referral
    };
  } catch (error) {
    console.error('Error failing referral reward:', error);
    throw error;
  }
};

/**
 * Get referral statistics for an organization
 * @param {string} organizationId - Organization ID
 * @returns {Promise<object>} Referral statistics
 */
const getReferralStats = async (organizationId) => {
  try {
    // Total referrals made
    const totalReferralsMade = await prisma.referral.count({
      where: { referrerOrganizationId: organizationId }
    });

    // Completed referrals made
    const completedReferrals = await prisma.referral.count({
      where: {
        referrerOrganizationId: organizationId,
        rewardStatus: 'COMPLETED'
      }
    });

    // Pending referrals
    const pendingReferrals = await prisma.referral.count({
      where: {
        referrerOrganizationId: organizationId,
        rewardStatus: 'PENDING'
      }
    });

    // Failed referrals
    const failedReferrals = await prisma.referral.count({
      where: {
        referrerOrganizationId: organizationId,
        rewardStatus: 'FAILED'
      }
    });

    // Total referrals received
    const totalReferralsReceived = await prisma.referral.count({
      where: { referredOrganizationId: organizationId }
    });

    return {
      referralsMade: {
        total: totalReferralsMade,
        completed: completedReferrals,
        pending: pendingReferrals,
        failed: failedReferrals
      },
      referralsReceived: {
        total: totalReferralsReceived
      }
    };
  } catch (error) {
    console.error('Error getting referral stats:', error);
    throw error;
  }
};

module.exports = {
  generateReferralCode,
  createReferral,
  getReferralByCode,
  validateReferralCode,
  getReferralsByReferrer,
  getReferralsReceived,
  completeReferralReward,
  failReferralReward,
  getReferralStats
};
