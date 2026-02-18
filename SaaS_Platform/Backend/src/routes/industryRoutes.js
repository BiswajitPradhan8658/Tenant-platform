const express = require("express");
const router = express.Router();
const industryController = require("../controllers/industryController");
const authMiddleware = require("../middlewares/authMiddleware");
const { requireRole } = require("../middlewares/roleMiddleware");

// Public routes
router.get("/", industryController.getAllIndustries);
router.get("/:id", industryController.getIndustryById);
router.get("/:name/features", industryController.getIndustryFeatures);

// Protected routes
router.get(
  "/organization/:organizationId/modules",
  authMiddleware,
  industryController.getOrganizationModules,
);

router.post(
  "/organization/:organizationId/modules",
  authMiddleware,
  requireRole("ADMIN"),
  industryController.enableModule,
);

router.delete(
  "/organization/:organizationId/modules/:industryId",
  authMiddleware,
  requireRole("ADMIN"),
  industryController.disableModule,
);

// Seed route (Super Admin only)
router.post(
  "/seed",
  authMiddleware,
  requireRole("SUPER_ADMIN"),
  industryController.seedIndustries,
);

module.exports = router;
