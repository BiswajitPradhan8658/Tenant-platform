const prisma = require("../config/prismaClient");

// List all partners
const listPartners = async () => {
  try {
    const partners = await prisma.partner.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        commissionRate: true,
        isActive: true,
        createdAt: true,
      },
    });

    return { success: true, data: partners };
  } catch (error) {
    return {
      success: false,
      message: "Failed to list partners",
      error: error.message,
    };
  }
};

// Register a new partner
const registerPartner = async (name, email, commissionRate) => {
  try {
    // Validate inputs
    if (!name || name.trim().length < 2) {
      return {
        success: false,
        message: "Partner name must be at least 2 characters",
      };
    }

    if (!email || !email.includes("@")) {
      return { success: false, message: "Valid email is required" };
    }

    if (
      commissionRate === undefined ||
      commissionRate < 0 ||
      commissionRate > 100
    ) {
      return {
        success: false,
        message: "Commission rate must be between 0 and 100",
      };
    }

    // Check if partner with email already exists
    const existingPartner = await prisma.partner.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingPartner) {
      return {
        success: false,
        message: "Partner with this email already exists",
      };
    }

    // Create new partner
    const partner = await prisma.partner.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase(),
        commissionRate,
        isActive: true,
      },
    });

    return {
      success: true,
      message: "Partner registered successfully",
      data: partner,
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to register partner",
      error: error.message,
    };
  }
};

// Assign an organization to a partner
const assignOrganizationToPartner = async (partnerId, organizationId) => {
  try {
    // Validate inputs
    if (!partnerId || !organizationId) {
      return {
        success: false,
        message: "Partner ID and Organization ID are required",
      };
    }

    // Verify partner exists and is active
    const partner = await prisma.partner.findUnique({
      where: { id: partnerId },
    });

    if (!partner) {
      return { success: false, message: "Partner not found" };
    }

    if (!partner.isActive) {
      return { success: false, message: "Partner is inactive" };
    }

    // Verify organization exists
    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
    });

    if (!organization) {
      return { success: false, message: "Organization not found" };
    }

    // Check if organization is already assigned to a partner
    const existingAssignment = await prisma.partnerOrganization.findUnique({
      where: { organizationId },
    });

    if (existingAssignment) {
      return {
        success: false,
        message: "Organization is already assigned to a partner",
      };
    }

    // Create partner-organization relationship
    const partnerOrganization = await prisma.partnerOrganization.create({
      data: {
        partnerId,
        organizationId,
      },
      include: {
        partner: {
          select: {
            id: true,
            name: true,
            email: true,
            commissionRate: true,
          },
        },
        organization: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return {
      success: true,
      message: "Organization assigned to partner successfully",
      data: partnerOrganization,
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to assign organization to partner",
      error: error.message,
    };
  }
};

// Get all organizations for a partner
const getPartnerOrganizations = async (partnerId) => {
  try {
    // Validate input
    if (!partnerId) {
      return { success: false, message: "Partner ID is required" };
    }

    // Verify partner exists
    const partner = await prisma.partner.findUnique({
      where: { id: partnerId },
    });

    if (!partner) {
      return { success: false, message: "Partner not found" };
    }

    // Get all organizations for this partner
    const partnerOrganizations = await prisma.partnerOrganization.findMany({
      where: { partnerId },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
            country: true,
            currency: true,
          },
        },
        partner: {
          select: {
            id: true,
            name: true,
            commissionRate: true,
          },
        },
      },
      orderBy: { onboardedAt: "desc" },
    });

    if (partnerOrganizations.length === 0) {
      return {
        success: true,
        message: "No organizations found for this partner",
        data: [],
      };
    }

    return {
      success: true,
      message: `Found ${partnerOrganizations.length} organizations for partner`,
      data: partnerOrganizations,
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to fetch partner organizations",
      error: error.message,
    };
  }
};

// Calculate partner commission based on organization subscription
const calculatePartnerCommission = async (partnerId, organizationId) => {
  try {
    // Validate inputs
    if (!partnerId || !organizationId) {
      return {
        success: false,
        message: "Partner ID and Organization ID are required",
      };
    }

    // Verify the partnership exists
    const partnership = await prisma.partnerOrganization.findFirst({
      where: {
        partnerId,
        organizationId,
      },
      include: {
        partner: true,
        organization: {
          include: {
            subscriptions: {
              include: {
                plan: true,
              },
            },
          },
        },
      },
    });

    if (!partnership) {
      return { success: false, message: "Partnership not found" };
    }

    // Get the organization's current subscription
    const subscription = partnership.organization.subscriptions[0];

    if (!subscription) {
      return {
        success: true,
        message: "Organization has no active subscription",
        data: {
          organizationId,
          partnerId,
          monthlyRevenue: 0,
          commissionRate: partnership.partner.commissionRate,
          monthlyCommission: 0,
          yearlyCommission: 0,
        },
      };
    }

    // Calculate commission
    const monthlyRevenue = subscription.plan.priceMonthly;
    const yearlyRevenue = subscription.plan.priceYearly;
    const commissionRate = partnership.partner.commissionRate / 100;
    const monthlyCommission = monthlyRevenue * commissionRate;
    const yearlyCommission = yearlyRevenue * commissionRate;

    return {
      success: true,
      message: "Commission calculated successfully",
      data: {
        organizationId,
        organizationName: partnership.organization.name,
        partnerId,
        partnerName: partnership.partner.name,
        planName: subscription.plan.name,
        monthlyRevenue,
        yearlyRevenue,
        commissionRate: partnership.partner.commissionRate,
        monthlyCommission: Math.round(monthlyCommission * 100) / 100,
        yearlyCommission: Math.round(yearlyCommission * 100) / 100,
      },
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to calculate partner commission",
      error: error.message,
    };
  }
};

module.exports = {
  registerPartner,
  listPartners,
  assignOrganizationToPartner,
  getPartnerOrganizations,
  calculatePartnerCommission,
};
