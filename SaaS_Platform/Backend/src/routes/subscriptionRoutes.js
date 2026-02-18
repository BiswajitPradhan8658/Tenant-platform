const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");
const adminAuthorizationMiddleware = require("../middlewares/adminAuthorizationMiddleware");
const {
  getCurrentSubscription,
  upgradeSubscription,
  getAvailablePlans,
  createCheckout,
  confirmCheckout,
  cancelSubscription,
  getSubscriptionHistory,
} = require("../controllers/subscriptionController");

const router = express.Router();

// List available plans
router.get("/plans", authMiddleware, getAvailablePlans);

// Get current subscription for authenticated user's organization
router.get("/current", authMiddleware, getCurrentSubscription);

// Razorpay checkout + confirmation
router.post(
  "/checkout",
  authMiddleware,
  adminAuthorizationMiddleware,
  createCheckout,
);
router.post(
  "/confirm",
  authMiddleware,
  adminAuthorizationMiddleware,
  confirmCheckout,
);

// Cancel and history
router.post(
  "/cancel",
  authMiddleware,
  adminAuthorizationMiddleware,
  cancelSubscription,
);
router.get(
  "/history",
  authMiddleware,
  adminAuthorizationMiddleware,
  getSubscriptionHistory,
);

// Upgrade subscription to a different plan (admin only)
router.post(
  "/upgrade",
  authMiddleware,
  adminAuthorizationMiddleware,
  upgradeSubscription,
);

module.exports = router;
