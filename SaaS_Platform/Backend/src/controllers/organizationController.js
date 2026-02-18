const { getOrganizationById, getAllOrganizations, updateOrganization, deleteOrganization, getOrganizationSettings } = require('../services/organizationService');
const { createAuditLog, AuditLogActions } = require('../services/auditLogService');

// Get current user's organization details
const getCurrentUserOrganization = async (req, res) => {
  try {
    // Get organization ID from authenticated user
    const organizationId = req.user.organizationId;

    // Validate organization ID exists
    if (!organizationId) {
      return res.status(400).json({ message: 'Organization ID not found for user' });
    }

    // Fetch organization details using service
    const result = await getOrganizationById(organizationId);

    // Handle service error
    if (!result.success) {
      return res.status(404).json(result);
    }

    // Return organization data
    res.status(200).json(result.data);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch organization', error: error.message });
  }
};

// Get all organizations (admin only)
const getAllOrganizationsData = async (req, res) => {
  try {
    // Fetch all organizations using service
    const result = await getAllOrganizations();

    // Handle service error
    if (!result.success) {
      return res.status(500).json(result);
    }

    // Return all organizations
    res.status(200).json(result.data);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch organizations', error: error.message });
  }
};

// Update organization (owner only)
const updateOrganziation = async (req, res) => {
  try {
    const { name } = req.body;
    const organizationId = req.user.organizationId;

    // Validate input
    if (!name || typeof name !== 'string') {
      return res.status(400).json({ message: 'Organization name is required' });
    }

    // Update organization using service
    const result = await updateOrganization(organizationId, { name });

    if (!result.success) {
      return res.status(400).json({
        message: result.message,
        error: result.error
      });
    }

    // Log organization update
    await createAuditLog(organizationId, req.user.id, AuditLogActions.ORGANIZATION_UPDATE, {
      changes: { name },
      timestamp: new Date().toISOString(),
    });

    res.status(200).json({
      success: true,
      message: result.message,
      data: result.data
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update organization', error: error.message });
  }
};

// Delete organization (owner only)
// This will cascade delete all users in the organization
const deleteOrganizationData = async (req, res) => {
  try {
    const organizationId = req.user.organizationId;

    // Delete organization using service
    const result = await deleteOrganization(organizationId);

    if (!result.success) {
      return res.status(400).json({
        message: result.message,
        error: result.error
      });
    }

    res.status(200).json({
      success: true,
      message: result.message
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete organization', error: error.message });
  }
};

// Get organization settings (country, currency, timezone, language, compliance region)
const getOrganizationSettingsData = async (req, res) => {
  try {
    // Get organization ID from authenticated user
    const organizationId = req.user.organizationId;

    // Validate organization ID exists
    if (!organizationId) {
      return res.status(400).json({ message: 'Organization ID not found for user' });
    }

    // Fetch organization settings using service
    const result = await getOrganizationSettings(organizationId);

    // Handle service error
    if (!result.success) {
      return res.status(404).json(result);
    }

    // Return settings data
    res.status(200).json(result.data);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch organization settings', error: error.message });
  }
};

module.exports = {
  getCurrentUserOrganization,
  getAllOrganizationsData,
  updateOrganziation,
  deleteOrganizationData,
  getOrganizationSettingsData,
};
