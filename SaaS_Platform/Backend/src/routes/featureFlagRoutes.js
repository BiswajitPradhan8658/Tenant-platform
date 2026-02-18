const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const { requireEmailVerification } = require('../middlewares/securityMiddleware');
const {
  checkFeatureEnabled,
  checkFeatureEnabledForCountry,
  getAllFlags,
  getFlag,
  createFlag,
  updateFlag,
  deleteFlag,
  enableFlag,
  disableFlag,
  addRegion,
  removeRegion,
  enableCountries,
  disableCountries,
  addCountryEnabled,
  removeCountryEnabled,
  addCountryDisabled,
  removeCountryDisabled,
} = require('../controllers/featureFlagController');

/**
 * User Routes - Check if feature is enabled
 */

/**
 * GET /api/features/check/:featureName
 * Check if a feature is enabled for the user's organization
 * Requires: Authentication
 */
router.get(
  '/check/:featureName',
  authMiddleware,
  checkFeatureEnabled
);

/**
 * Admin Routes - Manage feature flags
 * All admin routes require: Authentication, email verification, and ADMIN role
 */

/**
 * GET /api/features/admin/flags
 * Get all feature flags
 */
router.get(
  '/admin/flags',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  getAllFlags
);

/**
 * GET /api/features/admin/flags/:featureName
 * Get specific feature flag details
 */
router.get(
  '/admin/flags/:featureName',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  getFlag
);

/**
 * POST /api/features/admin/flags
 * Create a new feature flag
 * Body: { name, enabled?, rolloutRegions? }
 */
router.post(
  '/admin/flags',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  createFlag
);

/**
 * PUT /api/features/admin/flags/:featureName
 * Update a feature flag
 * Body: { enabled?, rolloutRegions? }
 */
router.put(
  '/admin/flags/:featureName',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  updateFlag
);

/**
 * DELETE /api/features/admin/flags/:featureName
 * Delete a feature flag
 */
router.delete(
  '/admin/flags/:featureName',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  deleteFlag
);

/**
 * POST /api/features/admin/flags/:featureName/enable
 * Enable a feature flag globally
 */
router.post(
  '/admin/flags/:featureName/enable',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  enableFlag
);

/**
 * POST /api/features/admin/flags/:featureName/disable
 * Disable a feature flag globally
 */
router.post(
  '/admin/flags/:featureName/disable',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  disableFlag
);

/**
 * POST /api/features/admin/flags/:featureName/regions/add
 * Add a region to feature flag rollout
 * Body: { region: string }
 */
router.post(
  '/admin/flags/:featureName/regions/add',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  addRegion
);

/**
 * POST /api/features/admin/flags/:featureName/regions/remove
 * Remove a region from feature flag rollout
 * Body: { region: string }
 */
router.post(
  '/admin/flags/:featureName/regions/remove',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  removeRegion
);

/**
 * User Routes - Check feature for specific country
 */

/**
 * GET /api/features/check/:featureName/country/:countryCode
 * Check if a feature is enabled for a specific country
 * Requires: Authentication
 */
router.get(
  '/check/:featureName/country/:countryCode',
  authMiddleware,
  checkFeatureEnabledForCountry
);

/**
 * Country-Level Feature Management Routes (ADMIN only)
 */

/**
 * PUT /api/features/admin/flags/:featureName/countries/enable
 * Enable a feature for specific countries (whitelist approach)
 * Body: { countries: ["US", "GB", "CA"] }
 */
router.put(
  '/admin/flags/:featureName/countries/enable',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  enableCountries
);

/**
 * PUT /api/features/admin/flags/:featureName/countries/disable
 * Disable a feature for specific countries (blacklist approach)
 * Body: { countries: ["CN", "RU"] }
 */
router.put(
  '/admin/flags/:featureName/countries/disable',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  disableCountries
);

/**
 * POST /api/features/admin/flags/:featureName/countries/add-enabled
 * Add a country to feature's enabled list
 * Body: { country: "AU" }
 */
router.post(
  '/admin/flags/:featureName/countries/add-enabled',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  addCountryEnabled
);

/**
 * POST /api/features/admin/flags/:featureName/countries/remove-enabled
 * Remove a country from feature's enabled list
 * Body: { country: "AU" }
 */
router.post(
  '/admin/flags/:featureName/countries/remove-enabled',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  removeCountryEnabled
);

/**
 * POST /api/features/admin/flags/:featureName/countries/add-disabled
 * Add a country to feature's disabled list (blacklist)
 * Body: { country: "CN" }
 */
router.post(
  '/admin/flags/:featureName/countries/add-disabled',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  addCountryDisabled
);

/**
 * POST /api/features/admin/flags/:featureName/countries/remove-disabled
 * Remove a country from feature's disabled list
 * Body: { country: "CN" }
 */
router.post(
  '/admin/flags/:featureName/countries/remove-disabled',
  authMiddleware,
  requireEmailVerification,
  requireRole('ADMIN'),
  removeCountryDisabled
);

module.exports = router;
