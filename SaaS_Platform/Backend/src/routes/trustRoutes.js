const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authMiddleware");
const { requireRole } = require("../middlewares/roleMiddleware");
const {
  requireEmailVerification,
} = require("../middlewares/securityMiddleware");
const trustController = require("../controllers/trustController");

const {
  getActivityLogs,
  getSecurityStatus,
  exportActivityLogs,
  getAllCaseStudies,
  getCaseStudyById,
  getCaseStudyBySlug,
  createCaseStudy,
  updateCaseStudy,
  deleteCaseStudy,
  publishCaseStudy,
  getSocialProofByCountry,
  getAllSocialProofs,
  getGlobalSocialProof,
  updateSocialProof,
} = trustController;

/**
 * GET /api/trust/activity-logs
 * Get paginated activity logs for organization
 * Query params: skip, take, action, startDate, endDate
 * Requires: Authentication, email verification, and ADMIN role
 * ADMIN can view logs (SUPER_ADMIN has full access)
 */
router.get(
  "/activity-logs",
  authMiddleware,
  requireEmailVerification,
  requireRole("ADMIN"),
  getActivityLogs,
);

/**
 * GET /api/trust/security-status
 * Get security status of organization
 * Returns: Email verification stats, subscription status, user metrics
 * Requires: Authentication, email verification, and ADMIN role
 */
router.get(
  "/security-status",
  authMiddleware,
  requireEmailVerification,
  requireRole("ADMIN"),
  getSecurityStatus,
);

/**
 * GET /api/trust/activity-logs/export
 * Export activity logs in JSON or CSV format
 * Query params: format (json/csv), action, startDate, endDate
 * Requires: Authentication, email verification, and ADMIN role
 */
router.get(
  "/activity-logs/export",
  authMiddleware,
  requireEmailVerification,
  requireRole("ADMIN"),
  exportActivityLogs,
);

// ============================================
// CASE STUDY ROUTES
// ============================================

// Public routes
router.get("/case-studies", getAllCaseStudies);
router.get("/case-studies/slug/:slug", getCaseStudyBySlug);

// Protected routes
router.get(
  "/case-studies/:id",
  authMiddleware,
  requireRole("SUPER_ADMIN", "ADMIN"),
  getCaseStudyById,
);

router.post(
  "/case-studies",
  authMiddleware,
  requireRole("SUPER_ADMIN", "ADMIN"),
  createCaseStudy,
);

router.put(
  "/case-studies/:id",
  authMiddleware,
  requireRole("SUPER_ADMIN", "ADMIN"),
  updateCaseStudy,
);

router.delete(
  "/case-studies/:id",
  authMiddleware,
  requireRole("SUPER_ADMIN"),
  deleteCaseStudy,
);

router.post(
  "/case-studies/:id/publish",
  authMiddleware,
  requireRole("SUPER_ADMIN", "ADMIN"),
  publishCaseStudy,
);

// ============================================
// SOCIAL PROOF ROUTES
// ============================================

// Public routes
router.get("/social-proof", getAllSocialProofs);
router.get("/social-proof/global", getGlobalSocialProof);
router.get("/social-proof/:country", getSocialProofByCountry);

// Protected routes
router.put(
  "/social-proof/:country",
  authMiddleware,
  requireRole("SUPER_ADMIN"),
  updateSocialProof,
);

module.exports = router;
