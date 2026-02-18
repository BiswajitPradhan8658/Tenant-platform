// User Management Service
// Handles user operations with role-based access control
// Prevents privilege escalation and unauthorized operations

const prisma = require('../config/prismaClient');
const { canAssignRole, getAssignableRoles, canManageUser } = require('../utils/roleHierarchy');

// Update user role with security checks
// Prevents users from escalating their own or others' privileges
const updateUserRole = async (requestingUserId, targetUserId, newRole) => {
  try {
    // Get requesting user's information
    const requestingUser = await prisma.user.findUnique({
      where: { id: requestingUserId }
    });

    if (!requestingUser) {
      return { success: false, message: 'Requesting user not found', statusCode: 401 };
    }

    // Get target user's current information
    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId }
    });

    if (!targetUser) {
      return { success: false, message: 'Target user not found', statusCode: 404 };
    }

    // Prevent users from modifying their own role
    if (requestingUserId === targetUserId) {
      return { success: false, message: 'Cannot modify your own role', statusCode: 403 };
    }

    // Check if user can assign the requested role
    if (!canAssignRole(requestingUser.role, newRole)) {
      const assignableRoles = getAssignableRoles(requestingUser.role);
      return {
        success: false,
        message: 'Access denied: Cannot assign this role',
        assignableRoles,
        statusCode: 403
      };
    }

    // Check if user can manage the target user
    if (!canManageUser(requestingUser.role, targetUser.role)) {
      return {
        success: false,
        message: 'Access denied: Cannot manage users at this role level',
        statusCode: 403
      };
    }

    // Update the user's role
    const updatedUser = await prisma.user.update({
      where: { id: targetUserId },
      data: { role: newRole }
    });

    return {
      success: true,
      message: 'User role updated successfully',
      user: updatedUser,
      statusCode: 200
    };
  } catch (error) {
    return {
      success: false,
      message: 'Failed to update user role',
      error: error.message,
      statusCode: 500
    };
  }
};

// Get list of users that a specific user can manage
// SUPER_ADMIN can manage all users
// ADMIN can manage STAFF and USER
// STAFF can manage USER
// USER cannot manage anyone
const getUsersUserCanManage = async (userId) => {
  try {
    // Get user information
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return { success: false, message: 'User not found' };
    }

    // Get all users they can manage based on role hierarchy
    let managedUsers;

    if (user.role === 'SUPER_ADMIN') {
      // SUPER_ADMIN can manage all users
      managedUsers = await prisma.user.findMany({
        where: {
          NOT: { id: userId } // Exclude themselves
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          organizationId: true
        }
      });
    } else if (user.role === 'ADMIN') {
      // ADMIN can manage STAFF and USER in their organization
      managedUsers = await prisma.user.findMany({
        where: {
          organizationId: user.organizationId,
          role: { in: ['STAFF', 'USER'] }
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          organizationId: true
        }
      });
    } else if (user.role === 'STAFF') {
      // STAFF can manage USER in their organization
      managedUsers = await prisma.user.findMany({
        where: {
          organizationId: user.organizationId,
          role: 'USER'
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          organizationId: true
        }
      });
    } else {
      // USER cannot manage anyone
      managedUsers = [];
    }

    return {
      success: true,
      managedUsers,
      userRole: user.role,
      assignableRoles: getAssignableRoles(user.role)
    };
  } catch (error) {
    return {
      success: false,
      message: 'Failed to fetch managed users',
      error: error.message
    };
  }
};

module.exports = {
  updateUserRole,
  getUsersUserCanManage,
};
