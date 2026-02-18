const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const {
  requireSecurityChecks,
  requireEmailVerification,
  requireActiveSubscription,
  requireOrganizationOwnership,
} = require('../middlewares/securityMiddleware');

const router = express.Router();

// Protected test route - returns authenticated user details with security checks
router.get(
  '/protected',
  authMiddleware,
  requireSecurityChecks,
  (req, res) => {
    try {
      // req.user contains decoded user data from JWT token
      res.status(200).json({
        message: 'Access granted to protected route',
        user: req.user,
      });
    } catch (error) {
      res.status(500).json({ message: 'Failed to retrieve user details', error: error.message });
    }
  }
);

// Protected route with only email verification requirement
router.get(
  '/email-verified',
  authMiddleware,
  requireEmailVerification,
  (req, res) => {
    res.status(200).json({
      message: 'Email verified access granted',
      user: {
        id: req.user.id,
        email: req.user.email,
        name: req.user.name,
      },
    });
  }
);

// Protected route with only subscription requirement
router.get(
  '/subscription-active',
  authMiddleware,
  requireActiveSubscription,
  (req, res) => {
    res.status(200).json({
      message: 'Active subscription access granted',
      organizationId: req.user.organizationId,
    });
  }
);

module.exports = router;
