// Role Hierarchy and Permission Management
// Defines role levels and permission checking logic
// Role Hierarchy: SUPER_ADMIN > ADMIN > STAFF > USER

const ROLES = {
  SUPER_ADMIN: 4,  // Full system access
  ADMIN: 3,        // Organization admin
  STAFF: 2,        // Staff member
  USER: 1          // Regular user
};

// Check if user's role is at or above the required role level
// Returns true if user has sufficient permission
const hasRoleLevel = (userRole, requiredRole) => {
  const userLevel = ROLES[userRole];
  const requiredLevel = ROLES[requiredRole];

  if (!userLevel || !requiredLevel) {
    return false;
  }

  // User's role must be equal to or higher than required role
  return userLevel >= requiredLevel;
};

// Check if user can perform an action on a target user
// Prevents privilege escalation (users can't promote themselves or others)
const canManageUser = (userRole, targetUserRole) => {
  const userLevel = ROLES[userRole];
  const targetLevel = ROLES[targetUserRole];

  if (!userLevel || !targetLevel) {
    return false;
  }

  // Can only manage users at a lower level
  // SUPER_ADMIN can manage anyone, ADMIN can manage STAFF/USER, etc.
  return userLevel > targetLevel;
};

// Check if user can assign a specific role to another user
// Prevents escalating roles beyond their own level
const canAssignRole = (userRole, targetRole) => {
  const userLevel = ROLES[userRole];
  const targetLevel = ROLES[targetRole];

  if (!userLevel || !targetLevel) {
    return false;
  }

  // Can only assign roles that are lower than their own level
  // SUPER_ADMIN can assign ADMIN/STAFF/USER
  // ADMIN can assign STAFF/USER (not ADMIN or higher)
  return userLevel > targetLevel;
};

// Get all roles that a user can assign
// Prevents privilege escalation
const getAssignableRoles = (userRole) => {
  const userLevel = ROLES[userRole];

  if (!userLevel) {
    return [];
  }

  // Return all roles below the user's level
  return Object.entries(ROLES)
    .filter(([role, level]) => level < userLevel)
    .map(([role]) => role);
};

// Check if user can access organization data
// SUPER_ADMIN can access any org, ADMIN/STAFF/USER can only access their own
const canAccessOrganization = (userRole, userOrgId, targetOrgId) => {
  // SUPER_ADMIN can access any organization
  if (userRole === 'SUPER_ADMIN') {
    return true;
  }

  // Other roles can only access their own organization
  return userOrgId === targetOrgId;
};

module.exports = {
  ROLES,
  hasRoleLevel,
  canManageUser,
  canAssignRole,
  getAssignableRoles,
  canAccessOrganization,
};
