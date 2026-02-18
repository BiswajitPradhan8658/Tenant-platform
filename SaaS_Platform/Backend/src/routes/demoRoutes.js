const express = require("express");
const router = express.Router();
const demoController = require("../controllers/demoController");
const authMiddleware = require("../middlewares/authMiddleware");
const { requireRole } = require("../middlewares/roleMiddleware");

// Public routes
router.post("/", demoController.createDemo);

// Specific public routes BEFORE generic routes
router.get("/email/:email", demoController.getDemoByEmail);

// Protected routes - SPECIFIC ROUTES BEFORE WILDCARD PATTERNS
router.get(
  "/stats",
  authMiddleware,
  requireRole("ADMIN"),
  demoController.getDemoStats,
);

router.post(
  "/cleanup",
  authMiddleware,
  requireRole("SUPER_ADMIN"),
  demoController.cleanupExpiredDemos,
);

// GET all demos with pagination
router.get(
  "/",
  authMiddleware,
  requireRole("ADMIN"),
  demoController.getAllDemos,
);

// Specific ID routes - MUST come AFTER /stats, /cleanup, etc.
router.patch(
  "/:id/status",
  authMiddleware,
  requireRole("ADMIN"),
  demoController.updateDemoStatus,
);

// Wildcard ID route LAST (catch-all for GET /:id)
router.get(
  "/:id",
  authMiddleware,
  requireRole("ADMIN"),
  demoController.getDemoById,
);

module.exports = router;
