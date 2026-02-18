// User Management Controller
// Handles user-related operations with multi-organization support and role-based access control

const { updateUserRole, getUsersUserCanManage } = require('../services/userService');
const { 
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
} = require('../services/userManagementService');
const { createAuditLog, AuditLogActions } = require('../services/auditLogService');
const prisma = require('../config/prismaClient');

// Update a user's role
// Only users with sufficient privileges can change other users' roles
const changeUserRole = async (req, res) => {
  try {
    const { targetUserId, newRole } = req.body;

    // Validate input
    if (!targetUserId) {
      return res.status(400).json({ message: 'Target user ID is required' });
    }

    if (!newRole) {
      return res.status(400).json({ message: 'New role is required' });
    }

    // Get target user's current role and organization
    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      return res.status(404).json({ message: 'Target user not found' });
    }

    // Call service to update role with security checks
    const result = await updateUserRole(req.user.id, targetUserId, newRole);

    if (!result.success) {
      return res.status(result.statusCode).json({
        message: result.message,
        assignableRoles: result.assignableRoles
      });
    }

    // Log role change
    await createAuditLog(req.user.organizationId, req.user.id, AuditLogActions.ROLE_CHANGE, {
      targetUserId,
      targetUserEmail: targetUser.email,
      previousRole: targetUser.role,
      newRole,
      timestamp: new Date().toISOString(),
    });

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: 'Failed to change user role', error: error.message });
  }
};

// Get list of users that the current user can manage
// Respects role hierarchy
const getManagedUsers = async (req, res) => {
  try {
    const result = await getUsersUserCanManage(req.user.id);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch managed users', error: error.message });
  }
};

// Get all users in organization with their details
const getOrganizationUsersHandler = async (req, res) => {
  try {
    const { organizationId } = req.params;

    // Verify user has access to this organization
    if (req.user.organizationId !== organizationId && req.user.role !== 'SUPER_ADMIN') {
      const userOrg = await prisma.userOrganization.findUnique({
        where: {
          userId_organizationId: {
            userId: req.user.id,
            organizationId
          }
        }
      });

      if (!userOrg || userOrg.status === 'DELETED') {
        return res.status(403).json({ message: 'Access denied to this organization' });
      }
    }

    const users = await getOrganizationUsers(organizationId);
    res.status(200).json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch organization users', error: error.message });
  }
};

// Get user statistics
const getUserStatsHandler = async (req, res) => {
  try {
    const { organizationId } = req.params;

    // Check if user belongs to this organization or is SUPER_ADMIN
    if (req.user.organizationId !== organizationId && req.user.role !== 'SUPER_ADMIN') {
      const userOrgRecord = await prisma.userOrganization.findUnique({
        where: {
          userId_organizationId: {
            userId: req.user.id,
            organizationId
          }
        }
      });

      if (!userOrgRecord || userOrgRecord.status === 'DELETED') {
        return res.status(403).json({ message: 'Access denied to this organization' });
      }
    }

    const stats = await getUserStats(organizationId);
    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    console.error('Error calculating user stats:', error);
    res.status(500).json({ message: 'Failed to fetch user statistics', error: error.message });
  }
};

// Add user to an organization
const addUserToOrgHandler = async (req, res) => {
  try {
    const { userId, organizationId } = req.params;
    const { role } = req.body;

    // Verify authorization - SUPER_ADMIN or ADMIN role required
    if (req.user.role !== 'SUPER_ADMIN' && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const result = await addUserToOrganization(userId, organizationId, role || 'USER');

    // Log the action
    await createAuditLog(organizationId, req.user.id, AuditLogActions.USER_ADDED, {
      userId,
      organizationId,
      role: role || 'USER',
      timestamp: new Date().toISOString()
    });

    res.status(201).json({ success: true, data: result });
  } catch (error) {
    console.error('Error adding user to organization:', error);
    if (error.message.includes('already a member')) {
      return res.status(409).json({ message: error.message });
    }
    res.status(500).json({ message: 'Failed to add user to organization', error: error.message });
  }
};

// Remove user from organization
const removeUserFromOrgHandler = async (req, res) => {
  try {
    const { userId, organizationId } = req.params;

    // Verify authorization - SUPER_ADMIN or ADMIN role required
    if (req.user.role !== 'SUPER_ADMIN' && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const result = await removeUserFromOrganization(userId, organizationId);

    // Log the action
    await createAuditLog(organizationId, req.user.id, AuditLogActions.USER_REMOVED, {
      userId,
      organizationId,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ message: 'Failed to remove user from organization', error: error.message });
  }
};

// Update user preferences (region, language)
const updatePreferencesHandler = async (req, res) => {
  try {
    const { region, language } = req.body;

    if (!region && !language) {
      return res.status(400).json({ message: 'At least one preference must be provided' });
    }

    const result = await updateUserPreferences(req.user.id, { region, language });

    // Log the action
    await createAuditLog(req.user.organizationId, req.user.id, AuditLogActions.SETTINGS_UPDATED, {
      region,
      language,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update preferences', error: error.message });
  }
};

// Change user role in specific organization
const changeRoleInOrgHandler = async (req, res) => {
  try {
    const { userId, organizationId } = req.params;
    const { newRole } = req.body;

    if (!newRole) {
      return res.status(400).json({ message: 'New role is required' });
    }

    // Verify authorization - SUPER_ADMIN or ADMIN role required
    if (req.user.role !== 'SUPER_ADMIN' && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const result = await changeUserRoleInOrganization(userId, organizationId, newRole);

    // Log the action
    await createAuditLog(organizationId, req.user.id, AuditLogActions.ROLE_CHANGE, {
      userId,
      organizationId,
      newRole,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ message: 'Failed to change user role', error: error.message });
  }
};

// Delete user (soft delete)
const deleteUserHandler = async (req, res) => {
  try {
    const { userId } = req.params;

    // Only SUPER_ADMIN or the user themselves can delete
    if (req.user.role !== 'SUPER_ADMIN' && req.user.id !== userId) {
      return res.status(403).json({ message: 'Unauthorized to delete this user' });
    }

    const result = await deleteUser(userId);

    // Log the action
    await createAuditLog(req.user.organizationId, req.user.id, AuditLogActions.USER_DELETED, {
      userId,
      recoveryToken: result.recoveryToken,
      expiresAt: result.recoveryExpiresAt,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({ 
      success: true, 
      message: 'User account has been deleted. Account can be recovered within 30 days.',
      recoveryToken: result.recoveryToken 
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete user', error: error.message });
  }
};

// Recover deleted user
const recoverUserHandler = async (req, res) => {
  try {
    const { userId } = req.params;
    const { recoveryToken } = req.body;

    if (!recoveryToken) {
      return res.status(400).json({ message: 'Recovery token is required' });
    }

    const result = await recoverUser(userId, recoveryToken);

    // Log the action
    await createAuditLog(req.user.organizationId, req.user.id, AuditLogActions.USER_RECOVERED, {
      userId,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({ success: true, message: 'User account has been recovered', data: result });
  } catch (error) {
    if (error.message.includes('Invalid') || error.message.includes('expired')) {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Failed to recover user', error: error.message });
  }
};

// Update user status
const updateUserStatusHandler = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    // Only SUPER_ADMIN or organization admin can update status
    if (req.user.role !== 'SUPER_ADMIN' && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Unauthorized to update user status' });
    }

    const result = await updateUserStatus(userId, status);

    // Log the action
    await createAuditLog(req.user.organizationId, req.user.id, AuditLogActions.STATUS_UPDATED, {
      userId,
      newStatus: status,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update user status', error: error.message });
  }
};

// Get user's organizations
const getUserOrganizationsHandler = async (req, res) => {
  try {
    const userId = req.params.userId || req.user.id;

    // Users can only view their own organizations unless they're SUPER_ADMIN
    if (req.user.id !== userId && req.user.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ message: 'Unauthorized to view this user\'s organizations' });
    }

    const organizations = await getUserOrganizations(userId);
    res.status(200).json({ success: true, data: organizations });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch user organizations', error: error.message });
  }
};

// Get available regions
const getAvailableRegions = async (req, res) => {
  try {
    const regions = [
      { code: 'US', name: 'United States' },
      { code: 'EU', name: 'Europe' },
      { code: 'ASIA', name: 'Asia Pacific' },
      { code: 'LATAM', name: 'Latin America' },
      { code: 'AFRICA', name: 'Africa' },
      { code: 'MIDDLE_EAST', name: 'Middle East' }
    ];

    res.status(200).json({ success: true, data: regions });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch regions', error: error.message });
  }
};

// Get available languages
const getAvailableLanguages = async (req, res) => {
  try {
    const languages = [
      { code: 'en', name: 'English' },
      { code: 'es', name: 'Spanish' },
      { code: 'fr', name: 'French' },
      { code: 'de', name: 'German' },
      { code: 'it', name: 'Italian' },
      { code: 'pt', name: 'Portuguese' },
      { code: 'ja', name: 'Japanese' },
      { code: 'zh', name: 'Chinese' },
      { code: 'ru', name: 'Russian' },
      { code: 'ar', name: 'Arabic' }
    ];

    res.status(200).json({ success: true, data: languages });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch languages', error: error.message });
  }
};

module.exports = {
  changeUserRole,
  getManagedUsers,
  getOrganizationUsersHandler,
  getUserStatsHandler,
  addUserToOrgHandler,
  removeUserFromOrgHandler,
  updatePreferencesHandler,
  changeRoleInOrgHandler,
  deleteUserHandler,
  recoverUserHandler,
  updateUserStatusHandler,
  getUserOrganizationsHandler,
  getAvailableRegions,
  getAvailableLanguages
};
