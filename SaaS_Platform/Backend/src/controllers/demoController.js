const asyncHandler = require("../utils/asyncHandler");
const demoService = require("../services/demoService");

// @desc    Create a demo organization
// @route   POST /api/demos
// @access  Public
const createDemo = asyncHandler(async (req, res) => {
  const {
    email,
    firstName,
    lastName,
    companyName,
    phone,
    industryTypeId,
    country,
    language,
    timezone,
  } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  // Check for existing active demo
  const existingDemo = await demoService.getDemoByEmail(email);
  if (existingDemo && existingDemo.status === "ACTIVE") {
    const expiresIn = new Date(existingDemo.expiresAt) - new Date();
    const hoursLeft = Math.ceil(expiresIn / (1000 * 60 * 60));

    return res.status(400).json({
      message: `You already have an active demo. It expires in ${hoursLeft} hours.`,
      demo: existingDemo,
      expiresAt: existingDemo.expiresAt,
    });
  }

  const demo = await demoService.createDemoOrganization({
    email,
    firstName,
    lastName,
    companyName,
    phone,
    industryTypeId,
    country,
    language,
    timezone,
  });

  res.status(201).json({
    message: "Demo created successfully",
    demo: {
      id: demo.id,
      email: demo.email,
      companyName: demo.companyName,
      industry: demo.industry,
      organization: {
        id: demo.organization.id,
        name: demo.organization.name,
      },
      expiresAt: demo.expiresAt,
      status: demo.status,
    },
  });
});

// @desc    Get all demos
// @route   GET /api/demos
// @access  Private (Admin)
const getAllDemos = asyncHandler(async (req, res) => {
  const { status, industryTypeId, country, page, limit } = req.query;

  const result = await demoService.getAllDemos({
    status,
    industryTypeId,
    country,
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 20,
  });

  res.json(result);
});

// @desc    Get demo by ID
// @route   GET /api/demos/:id
// @access  Private (Admin)
const getDemoById = asyncHandler(async (req, res) => {
  const demo = await demoService.getDemoById(req.params.id);

  if (!demo) {
    return res.status(404).json({ message: "Demo not found" });
  }

  res.json(demo);
});

// @desc    Get demo by email (for checking demo status)
// @route   GET /api/demos/email/:email
// @access  Public
const getDemoByEmail = asyncHandler(async (req, res) => {
  const demo = await demoService.getDemoByEmail(req.params.email);

  if (!demo) {
    return res.status(404).json({ message: "No demo found for this email" });
  }

  res.json({
    id: demo.id,
    email: demo.email,
    companyName: demo.companyName,
    industry: demo.industry,
    organization: {
      id: demo.organization.id,
      name: demo.organization.name,
    },
    expiresAt: demo.expiresAt,
    status: demo.status,
    demoData: demo.demoData,
  });
});

// @desc    Update demo status
// @route   PATCH /api/demos/:id/status
// @access  Private (Admin)
const updateDemoStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: "Status is required" });
  }

  const validStatuses = ["ACTIVE", "EXPIRED", "CONVERTED", "CANCELLED"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  const demo = await demoService.updateDemoStatus(req.params.id, status);

  res.json({
    message: "Demo status updated successfully",
    demo,
  });
});

// @desc    Get demo statistics
// @route   GET /api/demos/stats
// @access  Private (Admin)
const getDemoStats = asyncHandler(async (req, res) => {
  const stats = await demoService.getDemoStats();
  res.json(stats);
});

// @desc    Cleanup expired demos (cron job endpoint)
// @route   POST /api/demos/cleanup
// @access  Private (Super Admin)
const cleanupExpiredDemos = asyncHandler(async (req, res) => {
  const count = await demoService.expireDemos();
  res.json({
    message: `Expired ${count} demos`,
    count,
  });
});

module.exports = {
  createDemo,
  getAllDemos,
  getDemoById,
  getDemoByEmail,
  updateDemoStatus,
  getDemoStats,
  cleanupExpiredDemos,
};
