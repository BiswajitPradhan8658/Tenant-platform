const prisma = require("../config/prismaClient");

// Create a new organization
const createOrganization = async (organizationData) => {
  try {
    const {
      name,
      country = "US",
      currency = "USD",
      timezone = "UTC",
      language = "en",
      industryType = "GENERIC",
    } = organizationData;

    // Validate required fields
    if (!name || name.trim().length < 2) {
      return {
        success: false,
        message: "Organization name is required and must be at least 2 characters",
      };
    }

    // Check if name already exists
    const existingOrg = await prisma.organization.findUnique({
      where: { name: name.trim() },
    });

    if (existingOrg) {
      return { success: false, message: "Organization name already exists" };
    }

    // Create organization
    const organization = await prisma.organization.create({
      data: {
        name: name.trim(),
        country,
        currency,
        timezone,
        language,
        industryType,
      },
    });

    return {
      success: true,
      message: "Organization created successfully",
      data: organization,
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to create organization",
      error: error.message,
    };
  }
};

// Get organization by ID
const getOrganizationById = async (organizationId) => {
  try {
    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
      include: {
        users: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
            createdAt: true,
          },
        },
      },
    });

    if (!organization) {
      return { success: false, message: "Organization not found" };
    }

    return { success: true, data: organization };
  } catch (error) {
    return {
      success: false,
      message: "Failed to fetch organization",
      error: error.message,
    };
  }
};

// Get all organizations (admin only)
const getAllOrganizations = async () => {
  try {
    const organizations = await prisma.organization.findMany({
      include: {
        users: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return { success: true, data: organizations };
  } catch (error) {
    return {
      success: false,
      message: "Failed to fetch organizations",
      error: error.message,
    };
  }
};

// Update organization (owner only)
const updateOrganization = async (organizationId, { name }) => {
  try {
    // Validate name
    if (!name || name.trim().length < 2) {
      return {
        success: false,
        message: "Organization name must be at least 2 characters",
      };
    }

    // Check if new name is already taken by another organization
    const existingOrg = await prisma.organization.findUnique({
      where: { name: name.trim() },
    });

    if (existingOrg && existingOrg.id !== organizationId) {
      return { success: false, message: "Organization name already exists" };
    }

    // Update organization
    const updatedOrg = await prisma.organization.update({
      where: { id: organizationId },
      data: { name: name.trim() },
      include: {
        users: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
    });

    return {
      success: true,
      message: "Organization updated successfully",
      data: updatedOrg,
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to update organization",
      error: error.message,
    };
  }
};

// Delete organization (owner only)
// Automatically cascades to delete all users in the organization
const deleteOrganization = async (organizationId) => {
  try {
    // Get organization to verify it exists
    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
    });

    if (!organization) {
      return { success: false, message: "Organization not found" };
    }

    // Delete organization
    // Cascade delete will automatically delete:
    // - All users in the organization
    // - All refresh tokens for those users
    await prisma.organization.delete({
      where: { id: organizationId },
    });

    return { success: true, message: "Organization deleted successfully" };
  } catch (error) {
    return {
      success: false,
      message: "Failed to delete organization",
      error: error.message,
    };
  }
};

// Get organization settings (localization and compliance)
const getOrganizationSettings = async (organizationId) => {
  try {
    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
      select: {
        country: true,
        currency: true,
        timezone: true,
        language: true,
        complianceRegion: true,
      },
    });

    if (!organization) {
      return { success: false, message: "Organization not found" };
    }

    return { success: true, data: organization };
  } catch (error) {
    return {
      success: false,
      message: "Failed to fetch organization settings",
      error: error.message,
    };
  }
};

module.exports = {
  createOrganization,
  getOrganizationById,
  getAllOrganizations,
  updateOrganization,
  deleteOrganization,
  getOrganizationSettings,
};
