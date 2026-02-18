// User Management Controller
// Handles user-related operations with role-based access control

const { updateUserRole, getUsersUserCanManage } = require('../services/userService');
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

module.exports = {
  changeUserRole,
  getManagedUsers,
};
