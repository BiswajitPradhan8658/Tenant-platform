// User Management Routes
// Multi-organization support with role-based operations and access control

const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const { requireEmailVerification } = require('../middlewares/securityMiddleware');
const { 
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
} = require('../controllers/userController');

const router = express.Router();

// ============ PUBLIC ENDPOINTS (No Auth Required) ============

// Get available regions
router.get('/settings/regions', getAvailableRegions);

// Get available languages
router.get('/settings/languages', getAvailableLanguages);

// ============ AUTHENTICATED ENDPOINTS (Auth Required) ============

// Get list of users that current user can manage
// Requires authentication and email verification
router.get(
  '/managed-users',
  authMiddleware,
  requireEmailVerification,
  getManagedUsers
);

// Get current user's organizations
router.get(
  '/my-organizations',
  authMiddleware,
  requireEmailVerification,
  (req, res, next) => {
    req.params.userId = req.user.id;
    next();
  },
  getUserOrganizationsHandler
);

// Get specific user's organizations (SUPER_ADMIN only)
router.get(
  '/:userId/organizations',
  authMiddleware,
  requireEmailVerification,
  getUserOrganizationsHandler
);

// Update user preferences (region, language)
router.put(
  '/preferences',
  authMiddleware,
  requireEmailVerification,
  updatePreferencesHandler
);

// Delete user account (soft delete)
router.delete(
  '/:userId',
  authMiddleware,
  requireEmailVerification,
  deleteUserHandler
);

// Recover deleted user account
router.post(
  '/:userId/recover',
  authMiddleware,
  requireEmailVerification,
  recoverUserHandler
);

// ============ ADMIN ENDPOINTS (Admin Role Required) ============

// Get all users in an organization
router.get(
  '/organization/:organizationId',
  authMiddleware,
  requireEmailVerification,
  getOrganizationUsersHandler
);

// Get user statistics for an organization
router.get(
  '/organization/:organizationId/stats',
  authMiddleware,
  requireEmailVerification,
  getUserStatsHandler
);

// Add user to an organization
router.post(
  '/:userId/organizations/:organizationId',
  authMiddleware,
  requireEmailVerification,
  addUserToOrgHandler
);

// Remove user from organization
router.delete(
  '/:userId/organizations/:organizationId',
  authMiddleware,
  requireEmailVerification,
  removeUserFromOrgHandler
);

// Change user role in specific organization
router.put(
  '/:userId/organizations/:organizationId/role',
  authMiddleware,
  requireEmailVerification,
  changeRoleInOrgHandler
);

// Update user status
router.put(
  '/:userId/status',
  authMiddleware,
  requireEmailVerification,
  updateUserStatusHandler
);

// Legacy endpoint: Update a user's global role
// Requires STAFF role or higher, authentication, and email verification
router.post(
  '/change-role',
  authMiddleware,
  requireEmailVerification,
  requireRole('STAFF'),
  changeUserRole
);

module.exports = router;
