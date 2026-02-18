const express = require("express");
const router = express.Router();
const leadController = require("../controllers/leadController");
const authMiddleware = require("../middlewares/authMiddleware");
const { requireRole } = require("../middlewares/roleMiddleware");

// Public routes
router.post("/", leadController.createLead);

// Protected routes
router.get(
  "/",
  authMiddleware,
  requireRole("ADMIN"),
  leadController.getAllLeads,
);

router.get(
  "/stats",
  authMiddleware,
  requireRole("ADMIN"),
  leadController.getLeadStats,
);

router.get(
  "/:id",
  authMiddleware,
  requireRole("ADMIN"),
  leadController.getLeadById,
);

router.put(
  "/:id",
  authMiddleware,
  requireRole("ADMIN"),
  leadController.updateLead,
);

router.patch(
  "/:id/status",
  authMiddleware,
  requireRole("ADMIN"),
  leadController.updateLeadStatus,
);

router.post(
  "/:id/assign",
  authMiddleware,
  requireRole("ADMIN"),
  leadController.assignLeadToPartner,
);

router.delete(
  "/:id",
  authMiddleware,
  requireRole("SUPER_ADMIN"),
  leadController.deleteLead,
);

module.exports = router;
