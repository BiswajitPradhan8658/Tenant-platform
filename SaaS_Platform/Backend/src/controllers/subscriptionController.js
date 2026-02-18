const {
  getActiveSubscription,
  checkSubscriptionStatus,
  listAvailablePlans,
} = require("../services/subscriptionService");
const {
  createAuditLog,
  AuditLogActions,
} = require("../services/auditLogService");
const prisma = require("../config/prismaClient");
const crypto = require("crypto");
const Razorpay = require("razorpay");
const config = require("../config/config");

const performUpgrade = async ({ organizationId, planName, userId }) => {
  const plan = await prisma.plan.findUnique({ where: { name: planName } });
  if (!plan) {
    return {
      success: false,
      status: 404,
      message: `Plan '${planName}' not found`,
    };
  }

  if (!plan.isActive) {
    return {
      success: false,
      status: 400,
      message: `Plan '${planName}' is not available`,
    };
  }

  const currentSubscription = await prisma.subscription.findUnique({
    where: { organizationId },
    include: { plan: true },
  });

  if (!currentSubscription) {
    return {
      success: false,
      status: 404,
      message: "Current subscription not found",
    };
  }

  if (currentSubscription.planId === plan.id) {
    return {
      success: false,
      status: 400,
      message: `Organization is already on the ${planName} plan`,
    };
  }

  const updatedSubscription = await prisma.subscription.update({
    where: { organizationId },
    data: {
      planId: plan.id,
      status: "ACTIVE",
      startDate: new Date(),
      endDate: null,
    },
    include: {
      plan: true,
      organization: {
        select: { id: true, name: true, currency: true },
      },
    },
  });

  await createAuditLog(
    organizationId,
    userId,
    AuditLogActions.SUBSCRIPTION_CHANGE,
    {
      newPlan: updatedSubscription.plan.name,
      previousPlan: currentSubscription.plan?.name,
      status: updatedSubscription.status,
      startDate: updatedSubscription.startDate,
      timestamp: new Date().toISOString(),
    },
  );

  return {
    success: true,
    status: 200,
    data: {
      organizationId: updatedSubscription.organizationId,
      plan: updatedSubscription.plan.name,
      maxUsers: updatedSubscription.plan.maxUsers,
      priceMonthly: updatedSubscription.plan.priceMonthly,
      priceYearly: updatedSubscription.plan.priceYearly,
      status: updatedSubscription.status,
      startDate: updatedSubscription.startDate,
    },
  };
};

const getAvailablePlans = async (_req, res) => {
  const result = await listAvailablePlans();
  if (!result.success) {
    return res.status(500).json(result);
  }
  return res.status(200).json({ success: true, data: result.data });
};

// Get current subscription for the authenticated user's organization
const getCurrentSubscription = async (req, res) => {
  try {
    // Get organization ID from authenticated user
    const organizationId = req.user.organizationId;

    // Validate organization ID exists
    if (!organizationId) {
      return res
        .status(400)
        .json({ message: "Organization ID not found for user" });
    }

    // Fetch subscription status using service
    const status = await checkSubscriptionStatus(organizationId);

    if (!status.success) {
      return res.status(404).json(status);
    }

    // Return subscription data
    res.status(200).json(status);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch subscription", error: error.message });
  }
};

// Upgrade subscription to a different plan (admin only)
const upgradeSubscription = async (req, res) => {
  try {
    // Get organization ID from authenticated user
    const organizationId = req.user.organizationId;
    const { planName } = req.body;

    // Validate input
    if (!planName || !["FREE", "PRO", "ENTERPRISE"].includes(planName)) {
      return res.status(400).json({
        message: "Invalid plan. Allowed plans: FREE, PRO, ENTERPRISE",
      });
    }

    // Validate organization ID exists
    if (!organizationId) {
      return res
        .status(400)
        .json({ message: "Organization ID not found for user" });
    }

    // Check if organization exists
    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
    });

    if (!organization) {
      return res.status(404).json({ message: "Organization not found" });
    }

    const result = await performUpgrade({
      organizationId,
      planName,
      userId: req.user.id,
    });

    if (!result.success) {
      return res.status(result.status).json({ message: result.message });
    }

    res.status(200).json({
      success: true,
      message: `Successfully upgraded to ${planName} plan`,
      data: result.data,
    });
  } catch (error) {
    res
      .status(500)
      .json({
        message: "Failed to upgrade subscription",
        error: error.message,
      });
  }
};

const createCheckout = async (req, res) => {
  try {
    const organizationId = req.user.organizationId;
    const { planName } = req.body;

    if (!planName || !["FREE", "PRO", "ENTERPRISE"].includes(planName)) {
      return res.status(400).json({
        message: "Invalid plan. Allowed plans: FREE, PRO, ENTERPRISE",
      });
    }

    if (!config.razorpay.keyId || !config.razorpay.keySecret) {
      return res.status(501).json({
        message: "Razorpay is not configured",
        requiredEnv: ["RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET"],
      });
    }

    const plan = await prisma.plan.findUnique({ where: { name: planName } });
    if (!plan) {
      return res.status(404).json({ message: `Plan '${planName}' not found` });
    }

    const amount = Math.max(0, Math.round(Number(plan.priceMonthly) * 100));
    if (amount <= 0) {
      return res.status(400).json({
        message: "Selected plan has no payable amount",
      });
    }

    const razorpay = new Razorpay({
      key_id: config.razorpay.keyId,
      key_secret: config.razorpay.keySecret,
    });

    const order = await razorpay.orders.create({
      amount,
      currency: config.razorpay.currency,
      receipt: `${organizationId}-${Date.now()}`,
      notes: {
        organizationId,
        planName,
      },
    });

    return res.status(200).json({
      success: true,
      data: {
        paymentProvider: "razorpay",
        keyId: config.razorpay.keyId,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        planName,
      },
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to create checkout", error: error.message });
  }
};

const confirmCheckout = async (req, res) => {
  try {
    const organizationId = req.user.organizationId;
    const {
      planName,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (!planName || !["FREE", "PRO", "ENTERPRISE"].includes(planName)) {
      return res.status(400).json({
        message: "Invalid plan. Allowed plans: FREE, PRO, ENTERPRISE",
      });
    }

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        message: "Missing Razorpay payment confirmation fields",
      });
    }

    if (!config.razorpay.keySecret) {
      return res.status(501).json({
        message: "Razorpay is not configured",
      });
    }

    const expected = crypto
      .createHmac("sha256", config.razorpay.keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expected !== razorpay_signature) {
      return res.status(400).json({ message: "Invalid Razorpay signature" });
    }

    const result = await performUpgrade({
      organizationId,
      planName,
      userId: req.user.id,
    });

    if (!result.success) {
      return res.status(result.status).json({ message: result.message });
    }

    await createAuditLog(organizationId, req.user.id, "PAYMENT_CONFIRMED", {
      provider: "razorpay",
      planName,
      razorpay_order_id,
      razorpay_payment_id,
      timestamp: new Date().toISOString(),
    });

    return res.status(200).json({
      success: true,
      message: "Payment confirmed and subscription upgraded",
      data: result.data,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to confirm checkout", error: error.message });
  }
};

const cancelSubscription = async (req, res) => {
  try {
    const organizationId = req.user.organizationId;
    const currentSubscription = await prisma.subscription.findUnique({
      where: { organizationId },
    });
    if (!currentSubscription) {
      return res
        .status(404)
        .json({ message: "Current subscription not found" });
    }

    const updated = await prisma.subscription.update({
      where: { organizationId },
      data: {
        status: "CANCELLED",
        endDate: new Date(),
      },
      include: { plan: true },
    });

    await createAuditLog(
      organizationId,
      req.user.id,
      AuditLogActions.SUBSCRIPTION_CHANGE,
      {
        newStatus: "CANCELLED",
        plan: updated.plan?.name,
        timestamp: new Date().toISOString(),
      },
    );

    return res.status(200).json({
      success: true,
      message: "Subscription cancelled",
      data: {
        status: updated.status,
        endDate: updated.endDate,
      },
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to cancel subscription", error: error.message });
  }
};

const getSubscriptionHistory = async (_req, res) => {
  // No transaction table yet; return empty history placeholder
  return res.status(200).json({ success: true, data: [] });
};

module.exports = {
  getAvailablePlans,
  getCurrentSubscription,
  upgradeSubscription,
  createCheckout,
  confirmCheckout,
  cancelSubscription,
  getSubscriptionHistory,
};
