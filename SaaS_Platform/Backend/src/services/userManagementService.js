const prisma = require('../config/prismaClient');

/**
 * User Management Service
 * Handles user operations with multi-organization support
 * Includes user status management, recovery, and region/language preferences
 */

// Get all users for an organization with their details and multi-org info
const getOrganizationUsers = async (organizationId) => {
  try {
    const users = await prisma.user.findMany({
      where: {
        OR: [
          { organizationId }, // Primary organization
          { userOrganizations: { some: { organizationId } } } // Secondary organizations
        ],
        status: { not: 'DELETED' } // Exclude deleted users
      },
      include: {
        userOrganizations: {
          where: { organizationId },
          select: {
            role: true,
            status: true,
            joinedAt: true,
            isOwner: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return users.map(user => ({
      ...user,
      organizations: user.userOrganizations,
      orgRole: user.userOrganizations[0]?.role || user.role,
      orgStatus: user.userOrganizations[0]?.status || user.status
    }));
  } catch (error) {
    console.error('Error fetching organization users:', error);
    throw error;
  }
};

// Get user statistics for an organization
const getUserStats = async (organizationId) => {
  try {
    const users = await prisma.user.findMany({
      where: {
        OR: [
          { organizationId },
          { userOrganizations: { some: { organizationId } } }
        ]
      }
    });

    const stats = {
      total: users.length,
      byStatus: {},
      byRole: {},
      byRegion: {}
    };

    users.forEach(user => {
      // Count by status
      stats.byStatus[user.status] = (stats.byStatus[user.status] || 0) + 1;

      // Count by role
      stats.byRole[user.role] = (stats.byRole[user.role] || 0) + 1;

      // Count by region
      stats.byRegion[user.region] = (stats.byRegion[user.region] || 0) + 1;
    });

    return stats;
  } catch (error) {
    console.error('Error calculating user stats:', error);
    throw error;
  }
};

// Add user to multiple organizations
const addUserToOrganization = async (userId, organizationId, role = 'USER') => {
  try {
    // Check if user already exists in organization
    const existingRelation = await prisma.userOrganization.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId
        }
      }
    });

    if (existingRelation && existingRelation.status !== 'DELETED') {
      throw new Error('User is already a member of this organization');
    }

    // If deleted, restore it
    if (existingRelation) {
      return await prisma.userOrganization.update({
        where: { id: existingRelation.id },
        data: {
          status: 'ACTIVE',
          leftAt: null,
          role
        }
      });
    }

    // Create new relationship
    return await prisma.userOrganization.create({
      data: {
        userId,
        organizationId,
        role,
        status: 'ACTIVE'
      }
    });
  } catch (error) {
    console.error('Error adding user to organization:', error);
    throw error;
  }
};

// Remove user from organization (soft delete)
const removeUserFromOrganization = async (userId, organizationId) => {
  try {
    return await prisma.userOrganization.update({
      where: {
        userId_organizationId: {
          userId,
          organizationId
        }
      },
      data: {
        status: 'DELETED',
        leftAt: new Date()
      }
    });
  } catch (error) {
    console.error('Error removing user from organization:', error);
    throw error;
  }
};

// Update user region and language preferences
const updateUserPreferences = async (userId, preferences) => {
  try {
    const { region, language } = preferences;

    return await prisma.user.update({
      where: { id: userId },
      data: {
        ...(region && { region }),
        ...(language && { language })
      },
      include: {
        userOrganizations: true
      }
    });
  } catch (error) {
    console.error('Error updating user preferences:', error);
    throw error;
  }
};

// Change user role in specific organization
const changeUserRoleInOrganization = async (userId, organizationId, newRole) => {
  try {
    const userOrg = await prisma.userOrganization.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId
        }
      }
    });

    if (!userOrg) {
      throw new Error('User is not a member of this organization');
    }

    return await prisma.userOrganization.update({
      where: { id: userOrg.id },
      data: { role: newRole }
    });
  } catch (error) {
    console.error('Error changing user role in organization:', error);
    throw error;
  }
};

// Soft delete user
const deleteUser = async (userId) => {
  try {
    const recoveryToken = require('crypto').randomBytes(32).toString('hex');
    const recoveryExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

    return await prisma.user.update({
      where: { id: userId },
      data: {
        status: 'DELETED',
        deletedAt: new Date(),
        recoveryToken,
        recoveryExpiresAt
      }
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};

// Recover deleted user
const recoverUser = async (userId, recoveryToken) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (user.status !== 'DELETED') {
      throw new Error('User is not deleted');
    }

    if (!user.recoveryToken || user.recoveryToken !== recoveryToken) {
      throw new Error('Invalid recovery token');
    }

    if (user.recoveryExpiresAt && user.recoveryExpiresAt < new Date()) {
      throw new Error('Recovery token has expired');
    }

    return await prisma.user.update({
      where: { id: userId },
      data: {
        status: 'ACTIVE',
        deletedAt: null,
        recoveryToken: null,
        recoveryExpiresAt: null
      }
    });
  } catch (error) {
    console.error('Error recovering user:', error);
    throw error;
  }
};

// Update user status
const updateUserStatus = async (userId, newStatus) => {
  try {
    if (!['ACTIVE', 'INACTIVE', 'DELETED', 'SUSPENDED'].includes(newStatus)) {
      throw new Error('Invalid user status');
    }

    return await prisma.user.update({
      where: { id: userId },
      data: { status: newStatus }
    });
  } catch (error) {
    console.error('Error updating user status:', error);
    throw error;
  }
};

// Get user organizations
const getUserOrganizations = async (userId) => {
  try {
    const userOrgs = await prisma.userOrganization.findMany({
      where: {
        userId,
        status: { not: 'DELETED' }
      },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
            country: true,
            currency: true,
            timezone: true,
            language: true
          }
        }
      },
      orderBy: { joinedAt: 'desc' }
    });

    return userOrgs;
  } catch (error) {
    console.error('Error fetching user organizations:', error);
    throw error;
  }
};

module.exports = {
  getOrganizationUsers,
  getUserStats,
  addUserToOrganization,
  removeUserFromOrganization,
  updateUserPreferences,
  changeUserRoleInOrganization,
  deleteUser,
  recoverUser,
  updateUserStatus,
  getUserOrganizations
};
