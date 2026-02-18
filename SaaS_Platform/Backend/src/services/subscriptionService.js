const prisma = require("../config/prismaClient");

const ensurePlan = async (name, priceMonthly, priceYearly, maxUsers) => {
  const existing = await prisma.plan.findUnique({ where: { name } });
  if (existing) return existing;

  return prisma.plan.create({
    data: {
      name,
      priceMonthly,
      priceYearly,
      maxUsers,
      isActive: true,
    },
  });
};

const ensureDefaultPlans = async () => {
  await ensurePlan("FREE", 0, 0, 5);
  await ensurePlan("PRO", 29, 290, 50);
  await ensurePlan("ENTERPRISE", 99, 990, 500);
};

// Create a default FREE subscription for a new organization
const createDefaultFreeSubscription = async (organizationId) => {
  try {
    await ensureDefaultPlans();

    const freePlan = await prisma.plan.findUnique({ where: { name: "FREE" } });

    // Create subscription for the organization
    const subscription = await prisma.subscription.create({
      data: {
        organizationId,
        planId: freePlan.id,
        status: "ACTIVE",
      },
      include: {
        plan: true,
      },
    });

    return {
      success: true,
      message: "Free subscription created",
      data: subscription,
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to create free subscription",
      error: error.message,
    };
  }
};

const listAvailablePlans = async () => {
  try {
    await ensureDefaultPlans();
    const plans = await prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { priceMonthly: "asc" },
      select: {
        id: true,
        name: true,
        priceMonthly: true,
        priceYearly: true,
        maxUsers: true,
        isActive: true,
      },
    });

    return { success: true, data: plans };
  } catch (error) {
    return {
      success: false,
      message: "Failed to list available plans",
      error: error.message,
    };
  }
};

// Create a subscription for an organization
const createSubscription = async (subscriptionData) => {
  try {
    const {
      organizationId,
      planName = "FREE",
      isTrial = false,
    } = subscriptionData;

    // Ensure plans exist
    await ensureDefaultPlans();

    // Get the plan
    const plan = await prisma.plan.findUnique({ where: { name: planName } });
    if (!plan) {
      return {
        success: false,
        message: `Plan "${planName}" not found`,
      };
    }

    // Check if organization already has a subscription
    const existingSubscription = await prisma.subscription.findUnique({
      where: { organizationId },
    });

    if (existingSubscription) {
      return {
        success: false,
        message: "Organization already has an active subscription",
        data: existingSubscription,
      };
    }

    // Create subscription
    const subscription = await prisma.subscription.create({
      data: {
        organizationId,
        planId: plan.id,
        status: isTrial ? "TRIAL" : "ACTIVE",
      },
      include: {
        plan: true,
      },
    });

    return {
      success: true,
      message: "Subscription created successfully",
      data: subscription,
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to create subscription",
      error: error.message,
    };
  }
};

// Get the active subscription for an organization
const getActiveSubscription = async (organizationId) => {
  try {
    // Validate organization exists
    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
    });

    if (!organization) {
      return { success: false, message: "Organization not found" };
    }

    // Get the subscription (each org has max one subscription due to unique constraint)
    const subscription = await prisma.subscription.findUnique({
      where: { organizationId },
      include: {
        plan: true,
      },
    });

    if (!subscription) {
      // Backfill for organizations created before subscriptions were provisioned
      const created = await createDefaultFreeSubscription(organizationId);
      if (!created?.success) {
        return { success: false, message: "No active subscription found" };
      }

      const backfilled = await prisma.subscription.findUnique({
        where: { organizationId },
        include: { plan: true },
      });

      if (!backfilled) {
        return { success: false, message: "No active subscription found" };
      }

      return { success: true, data: backfilled };
    }

    return { success: true, data: subscription };
  } catch (error) {
    return {
      success: false,
      message: "Failed to fetch subscription",
      error: error.message,
    };
  }
};

// Check subscription status and details for an organization
const checkSubscriptionStatus = async (organizationId) => {
  try {
    // Get the subscription
    const subscription = await prisma.subscription.findUnique({
      where: { organizationId },
      include: {
        plan: true,
        organization: {
          select: {
            id: true,
            name: true,
            currency: true,
          },
        },
      },
    });

    if (!subscription) {
      return {
        success: false,
        message: "No subscription found",
        isActive: false,
      };
    }

    // Check if subscription is active (not cancelled and within date range)
    const now = new Date();
    const isActive =
      subscription.status === "ACTIVE" &&
      subscription.startDate <= now &&
      (subscription.endDate === null || subscription.endDate > now);

    const status = {
      success: true,
      isActive,
      status: subscription.status,
      plan: subscription.plan.name,
      maxUsers: subscription.plan.maxUsers,
      priceMonthly: subscription.plan.priceMonthly,
      priceYearly: subscription.plan.priceYearly,
      startDate: subscription.startDate,
      endDate: subscription.endDate,
      daysRemaining: subscription.endDate
        ? Math.ceil((subscription.endDate - now) / (1000 * 60 * 60 * 24))
        : null,
    };

    return status;
  } catch (error) {
    return {
      success: false,
      message: "Failed to check subscription status",
      error: error.message,
      isActive: false,
    };
  }
};

module.exports = {
  ensureDefaultPlans,
  createDefaultFreeSubscription,
  createSubscription,
  getActiveSubscription,
  checkSubscriptionStatus,
  listAvailablePlans,
};
