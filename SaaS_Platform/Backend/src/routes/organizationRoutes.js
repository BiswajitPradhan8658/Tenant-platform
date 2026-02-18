const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const { requireOrganizationOwner } = require('../middlewares/organizationOwnershipMiddleware');
const { requireEmailVerification } = require('../middlewares/securityMiddleware');
const { 
  getCurrentUserOrganization, 
  getAllOrganizationsData,
  updateOrganziation,
  deleteOrganizationData,
  getOrganizationSettingsData
} = require('../controllers/organizationController');

const router = express.Router();

// Get logged-in user's organization (requires authentication and email verification)
router.get('/me', authMiddleware, requireEmailVerification, getCurrentUserOrganization);

// Get organization settings (localization and compliance)
router.get('/settings', authMiddleware, requireEmailVerification, getOrganizationSettingsData);

// Update organization (owner only, requires email verification)
router.put('/me', authMiddleware, requireEmailVerification, updateOrganziation);

// Delete organization (owner only, requires email verification)
// WARNING: This will delete all users in the organization and is irreversible
router.delete('/me', authMiddleware, requireEmailVerification, deleteOrganizationData);

// Get all organizations (requires authentication and admin role)
// Uncomment to use with admin authorization middleware
// const adminAuthorizationMiddleware = require('../middlewares/adminAuthorizationMiddleware');
// router.get('/all', authMiddleware, adminAuthorizationMiddleware, getAllOrganizationsData);

module.exports = router;
