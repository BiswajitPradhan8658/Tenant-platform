const express = require("express");
const router = express.Router();
const pricingController = require("../controllers/pricingController");
const authMiddleware = require("../middlewares/authMiddleware");
const { requireRole } = require("../middlewares/roleMiddleware");

// Public routes
router.get("/", pricingController.getAllRegionalPricing);
router.get("/:country", pricingController.getLocalizedPricing);
router.post("/convert", pricingController.convertCurrency);

// Protected routes
router.put(
  "/:country",
  authMiddleware,
  requireRole("SUPER_ADMIN"),
  pricingController.updateRegionalPricing,
);

router.post(
  "/seed",
  authMiddleware,
  requireRole("SUPER_ADMIN"),
  pricingController.seedPricing,
);

module.exports = router;
