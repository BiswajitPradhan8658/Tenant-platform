const express = require("express");
const router = express.Router();
const demoController = require("../controllers/demoController");
const authMiddleware = require("../middlewares/authMiddleware");
const { requireRole } = require("../middlewares/roleMiddleware");

// Public routes
router.post("/", demoController.createDemo);
router.get("/email/:email", demoController.getDemoByEmail);

// Protected routes
router.get(
  "/",
  authMiddleware,
  requireRole("ADMIN"),
  demoController.getAllDemos,
);

router.get(
  "/stats",
  authMiddleware,
  requireRole("ADMIN"),
  demoController.getDemoStats,
);

router.get(
  "/:id",
  authMiddleware,
  requireRole("ADMIN"),
  demoController.getDemoById,
);

router.patch(
  "/:id/status",
  authMiddleware,
  requireRole("ADMIN"),
  demoController.updateDemoStatus,
);

// Cleanup route (for cron jobs)
router.post(
  "/cleanup",
  authMiddleware,
  requireRole("SUPER_ADMIN"),
  demoController.cleanupExpiredDemos,
);

module.exports = router;
