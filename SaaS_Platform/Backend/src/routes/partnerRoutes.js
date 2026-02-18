const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");
const { requireRole } = require("../middlewares/roleMiddleware");
const {
  registerNewPartner,
  listAllPartners,
  getPartnerOrganizationsData,
  assignOrgToPartner,
  getPartnerCommission,
} = require("../controllers/partnerController");

const router = express.Router();

// Register a new partner (SUPER_ADMIN only)
router.post(
  "/register",
  authMiddleware,
  requireRole("SUPER_ADMIN"),
  registerNewPartner,
);

// List partners (SUPER_ADMIN only)
router.get("/", authMiddleware, requireRole("SUPER_ADMIN"), listAllPartners);

// Get all organizations for a partner (SUPER_ADMIN only)
router.get(
  "/:partnerId/organizations",
  authMiddleware,
  requireRole("SUPER_ADMIN"),
  getPartnerOrganizationsData,
);

// Assign an organization to a partner (SUPER_ADMIN only)
router.post(
  "/assign",
  authMiddleware,
  requireRole("SUPER_ADMIN"),
  assignOrgToPartner,
);

// Calculate partner commission (SUPER_ADMIN only)
router.get(
  "/:partnerId/commission/:organizationId",
  authMiddleware,
  requireRole("SUPER_ADMIN"),
  getPartnerCommission,
);

module.exports = router;
