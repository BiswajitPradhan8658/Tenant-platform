// User Management Routes
// Role-based operations with access control

const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const { requireEmailVerification } = require('../middlewares/securityMiddleware');
const { changeUserRole, getManagedUsers } = require('../controllers/userController');

const router = express.Router();

// Get list of users that current user can manage
// Requires authentication and email verification
router.get(
  '/managed-users',
  authMiddleware,
  requireEmailVerification,
  getManagedUsers
);

// Update a user's role
// Requires STAFF role or higher, authentication, and email verification
router.post(
  '/change-role',
  authMiddleware,
  requireEmailVerification,
  requireRole('STAFF'),
  changeUserRole
);

module.exports = router;
