const asyncHandler = require("../utils/asyncHandler");
const leadService = require("../services/leadService");

// @desc    Create a new lead
// @route   POST /api/leads
// @access  Public
const createLead = asyncHandler(async (req, res) => {
  const {
    email,
    phone,
    firstName,
    lastName,
    companyName,
    country,
    industryTypeId,
    source,
    partnerId,
    utmSource,
    utmMedium,
    utmCampaign,
  } = req.body;

  // Check if lead already exists
  const existingLead = await leadService.getLeadByEmail(email);
  if (existingLead) {
    // Update existing lead with new info
    const updatedLead = await leadService.updateLead(existingLead.id, {
      phone: phone || existingLead.phone,
      firstName: firstName || existingLead.firstName,
      lastName: lastName || existingLead.lastName,
      companyName: companyName || existingLead.companyName,
      country: country || existingLead.country,
      industryTypeId: industryTypeId || existingLead.industryTypeId,
    });

    return res.status(200).json({
      message: "Lead updated successfully",
      lead: updatedLead,
    });
  }

  const lead = await leadService.createLead({
    email: email.toLowerCase(),
    phone,
    firstName,
    lastName,
    companyName,
    country,
    industryTypeId,
    source: source || "WEBSITE",
    partnerId,
    utmSource,
    utmMedium,
    utmCampaign,
  });

  res.status(201).json({
    message: "Lead created successfully",
    lead,
  });
});

// @desc    Get all leads
// @route   GET /api/leads
// @access  Private (Admin)
const getAllLeads = asyncHandler(async (req, res) => {
  const {
    status,
    source,
    partnerId,
    country,
    industryTypeId,
    minScore,
    page,
    limit,
  } = req.query;

  const result = await leadService.getAllLeads({
    status,
    source,
    partnerId,
    country,
    industryTypeId: industryTypeId,
    minScore: minScore ? parseInt(minScore) : undefined,
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 20,
  });

  res.json(result);
});

// @desc    Get lead by ID
// @route   GET /api/leads/:id
// @access  Private (Admin)
const getLeadById = asyncHandler(async (req, res) => {
  const lead = await leadService.getLeadById(req.params.id);

  if (!lead) {
    return res.status(404).json({ message: "Lead not found" });
  }

  res.json(lead);
});

// @desc    Update lead
// @route   PUT /api/leads/:id
// @access  Private (Admin)
const updateLead = asyncHandler(async (req, res) => {
  const lead = await leadService.updateLead(req.params.id, req.body);

  if (!lead) {
    return res.status(404).json({ message: "Lead not found" });
  }

  res.json({
    message: "Lead updated successfully",
    lead,
  });
});

// @desc    Update lead status
// @route   PATCH /api/leads/:id/status
// @access  Private (Admin)
const updateLeadStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: "Status is required" });
  }

  const validStatuses = [
    "NEW",
    "CONTACTED",
    "DEMO",
    "TRIAL",
    "CONVERTED",
    "LOST",
  ];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  const lead = await leadService.updateLeadStatus(req.params.id, status);

  res.json({
    message: "Lead status updated successfully",
    lead,
  });
});

// @desc    Delete lead
// @route   DELETE /api/leads/:id
// @access  Private (Super Admin)
const deleteLead = asyncHandler(async (req, res) => {
  await leadService.deleteLead(req.params.id);

  res.json({ message: "Lead deleted successfully" });
});

// @desc    Get lead statistics
// @route   GET /api/leads/stats
// @access  Private (Admin)
const getLeadStats = asyncHandler(async (req, res) => {
  const { partnerId, startDate, endDate } = req.query;

  const stats = await leadService.getLeadStats({
    partnerId,
    startDate,
    endDate,
  });

  res.json(stats);
});

// @desc    Assign lead to partner
// @route   POST /api/leads/:id/assign
// @access  Private (Admin)
const assignLeadToPartner = asyncHandler(async (req, res) => {
  const { partnerId } = req.body;

  if (!partnerId) {
    return res.status(400).json({ message: "Partner ID is required" });
  }

  const lead = await leadService.assignLeadToPartner(req.params.id, partnerId);

  res.json({
    message: "Lead assigned to partner successfully",
    lead,
  });
});

module.exports = {
  createLead,
  getAllLeads,
  getLeadById,
  updateLead,
  updateLeadStatus,
  deleteLead,
  getLeadStats,
  assignLeadToPartner,
};
