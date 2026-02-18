/**
 * Organization Switch Service
 * Handles switching user's active organization and token generation
 * Ensures users can only switch to organizations they belong to
 */

const jwt = require('jsonwebtoken');
const prisma = require('../config/prismaClient');
const config = require('../config/config');
const { createAuditLog, AuditLogActions } = require('./auditLogService');

const JWT_SECRET = config.jwt.secret;

/**
 * Generate new JWT token with updated activeOrganizationId
 * Includes user's role in that specific organization
 * 
 * @param {string} userId - User ID
 * @param {string} activeOrganizationId - Organization ID to switch to
 * @returns {Promise<{accessToken, activeOrganization}>} New token and org details
 */
const generateMultiOrgToken = async (userId, activeOrganizationId) => {
  try {
    // Get user details
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        role: true,
        email: true,
      }
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Get user's role in the specific organization
    const userOrganization = await prisma.userOrganization.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId: activeOrganizationId
        }
      },
      select: {
        role: true,
        status: true
      }
    });

    if (!userOrganization) {
      throw new Error('User does not belong to this organization');
    }

    // Check if user is active in this organization
    if (userOrganization.status !== 'ACTIVE') {
      throw new Error(`User status in this organization is ${userOrganization.status}`);
    }

    // Get organization details for token verification
    const organization = await prisma.organization.findUnique({
      where: { id: activeOrganizationId },
      select: {
        id: true,
        name: true,
      }
    });

    if (!organization) {
      throw new Error('Organization not found');
    }

    // Generate JWT token with both user and organization context
    // activeOrganizationId is used to enforce multi-org isolation
    const accessToken = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,                    // User's global role
        organizationRole: userOrganization.role, // User's role in this org
        activeOrganizationId,               // Active organization context
        organizationName: organization.name,
        timestamp: Date.now(),
      },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    return {
      success: true,
      accessToken,
      activeOrganization: {
        id: organization.id,
        name: organization.name,
        userRole: userOrganization.role,
      }
    };

  } catch (error) {
    return {
      success: false,
      message: error.message,
      error: error
    };
  }
};

/**
 * Validate that user can switch to target organization
 * 
 * @param {string} userId - User ID
 * @param {string} targetOrganizationId - Organization to switch to
 * @returns {Promise<{canSwitch: boolean, reason?: string}>}
 */
const validateOrganizationSwitch = async (userId, targetOrganizationId) => {
  try {
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return { canSwitch: false, reason: 'User not found' };
    }

    // Check if organization exists
    const organization = await prisma.organization.findUnique({
      where: { id: targetOrganizationId }
    });

    if (!organization) {
      return { canSwitch: false, reason: 'Organization not found' };
    }

    // Check if user is member of this organization
    const userOrganization = await prisma.userOrganization.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId: targetOrganizationId
        }
      },
      select: {
        status: true,
        leftAt: true
      }
    });

    if (!userOrganization) {
      return { canSwitch: false, reason: 'User does not belong to this organization' };
    }

    // Check if user's status is ACTIVE in this organization
    if (userOrganization.status !== 'ACTIVE') {
      return { canSwitch: false, reason: `Cannot switch. User status in organization: ${userOrganization.status}` };
    }

    // Check if user left the organization
    if (userOrganization.leftAt) {
      return { canSwitch: false, reason: 'User has left this organization' };
    }

    return { canSwitch: true };

  } catch (error) {
    return { canSwitch: false, reason: error.message };
  }
};

/**
 * Get all organizations that user can switch to
 * 
 * @param {string} userId - User ID
 * @returns {Promise<Array>} List of organizations user can switch to
 */
const getUserSwitchableOrganizations = async (userId) => {
  try {
    const organizations = await prisma.userOrganization.findMany({
      where: {
        userId,
        status: 'ACTIVE',
        leftAt: null
      },
      select: {
        organization: {
          select: {
            id: true,
            name: true,
            country: true,
            timezone: true,
            language: true,
          }
        },
        role: true,
        joinedAt: true
      },
      orderBy: {
        joinedAt: 'asc'
      }
    });

    return organizations.map(uo => ({
      id: uo.organization.id,
      name: uo.organization.name,
      country: uo.organization.country,
      timezone: uo.organization.timezone,
      language: uo.organization.language,
      userRole: uo.role,
      joinedAt: uo.joinedAt,
    }));

  } catch (error) {
    console.error('Error fetching user organizations:', error);
    throw error;
  }
};

/**
 * Handle organization switch request
 * Validates, generates new token, and logs the action
 * 
 * @param {string} userId - User ID
 * @param {string} targetOrganizationId - Organization ID to switch to
 * @param {string} currentOrganizationId - Current organization (for audit log)
 * @returns {Promise<{success: boolean, accessToken?, message?}>}
 */
const switchOrganization = async (userId, targetOrganizationId, currentOrganizationId) => {
  try {
    // Validate switch is allowed
    const validation = await validateOrganizationSwitch(userId, targetOrganizationId);

    if (!validation.canSwitch) {
      return {
        success: false,
        message: validation.reason
      };
    }

    // Generate new token for the target organization
    const tokenResult = await generateMultiOrgToken(userId, targetOrganizationId);

    if (!tokenResult.success) {
      return {
        success: false,
        message: tokenResult.message
      };
    }

    // Log organization switch in audit log
    try {
      await createAuditLog(targetOrganizationId, userId, AuditLogActions.ORG_SWITCHED, {
        fromOrganizationId: currentOrganizationId,
        toOrganizationId: targetOrganizationId,
        timestamp: new Date().toISOString(),
        ipAddress: 'Internal'
      });
    } catch (auditError) {
      console.error('Failed to log organization switch:', auditError);
      // Don't fail the switch if audit logging fails
    }

    return {
      success: true,
      accessToken: tokenResult.accessToken,
      activeOrganization: tokenResult.activeOrganization,
      message: `Successfully switched to ${tokenResult.activeOrganization.name}`
    };

  } catch (error) {
    console.error('Organization switch error:', error);
    return {
      success: false,
      message: 'Failed to switch organization: ' + error.message
    };
  }
};

module.exports = {
  generateMultiOrgToken,
  validateOrganizationSwitch,
  getUserSwitchableOrganizations,
  switchOrganization
};
