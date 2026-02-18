const {
  registerPartner,
  listPartners,
  assignOrganizationToPartner,
  getPartnerOrganizations,
  calculatePartnerCommission,
} = require("../services/partnerService");

// Register a new partner (SUPER_ADMIN only)
const registerNewPartner = async (req, res) => {
  try {
    const { name, email, commissionRate } = req.body;

    // Validate required fields
    if (!name || !email || commissionRate === undefined) {
      return res.status(400).json({
        message: "Name, email, and commissionRate are required",
      });
    }

    // Register partner using service
    const result = await registerPartner(name, email, commissionRate);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.status(201).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to register partner", error: error.message });
  }
};

// List all partners (SUPER_ADMIN only)
const listAllPartners = async (_req, res) => {
  try {
    const result = await listPartners();
    if (!result.success) {
      return res.status(500).json(result);
    }
    return res.status(200).json({ success: true, data: result.data });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to list partners", error: error.message });
  }
};

// Get all organizations for a partner (SUPER_ADMIN only)
const getPartnerOrganizationsData = async (req, res) => {
  try {
    const { partnerId } = req.params;

    // Validate input
    if (!partnerId) {
      return res.status(400).json({ message: "Partner ID is required" });
    }

    // Fetch partner organizations using service
    const result = await getPartnerOrganizations(partnerId);

    if (!result.success) {
      return res.status(404).json(result);
    }

    res.status(200).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch partner organizations",
      error: error.message,
    });
  }
};

// Assign an organization to a partner (SUPER_ADMIN only)
const assignOrgToPartner = async (req, res) => {
  try {
    const { partnerId, organizationId } = req.body;

    // Validate input
    if (!partnerId || !organizationId) {
      return res.status(400).json({
        message: "Partner ID and Organization ID are required",
      });
    }

    // Assign organization to partner using service
    const result = await assignOrganizationToPartner(partnerId, organizationId);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.status(201).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to assign organization to partner",
      error: error.message,
    });
  }
};

// Calculate partner commission (SUPER_ADMIN only)
const getPartnerCommission = async (req, res) => {
  try {
    const { partnerId, organizationId } = req.params;

    // Validate input
    if (!partnerId || !organizationId) {
      return res.status(400).json({
        message: "Partner ID and Organization ID are required",
      });
    }

    // Calculate commission using service
    const result = await calculatePartnerCommission(partnerId, organizationId);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({
      message: "Failed to calculate partner commission",
      error: error.message,
    });
  }
};

module.exports = {
  registerNewPartner,
  listAllPartners,
  getPartnerOrganizationsData,
  assignOrgToPartner,
  getPartnerCommission,
};
