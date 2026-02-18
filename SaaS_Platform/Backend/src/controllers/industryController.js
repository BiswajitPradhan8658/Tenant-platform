const asyncHandler = require("../utils/asyncHandler");
const industryService = require("../services/industryService");

// @desc    Get all industries
// @route   GET /api/industries
// @access  Public
const getAllIndustries = asyncHandler(async (req, res) => {
  const industries = await industryService.getAllIndustries();

  // Parse features JSON for each industry
  const formattedIndustries = industries.map((industry) => ({
    id: industry.id,
    name: industry.name,
    description: industry.description,
    features:
      typeof industry.features === "string"
        ? JSON.parse(industry.features)
        : industry.features,
    isActive: industry.isActive,
  }));

  res.json(formattedIndustries);
});

// @desc    Get industry by ID
// @route   GET /api/industries/:id
// @access  Public
const getIndustryById = asyncHandler(async (req, res) => {
  const industry = await industryService.getIndustryById(req.params.id);

  if (!industry) {
    return res.status(404).json({ message: "Industry not found" });
  }

  res.json({
    id: industry.id,
    name: industry.name,
    description: industry.description,
    features:
      typeof industry.features === "string"
        ? JSON.parse(industry.features)
        : industry.features,
    isActive: industry.isActive,
  });
});

// @desc    Get industry features
// @route   GET /api/industries/:name/features
// @access  Public
const getIndustryFeatures = asyncHandler(async (req, res) => {
  const features = await industryService.getIndustryFeatures(req.params.name);

  if (!features) {
    return res.status(404).json({ message: "Industry not found" });
  }

  res.json(features);
});

// @desc    Get enabled modules for organization
// @route   GET /api/industries/organization/:organizationId/modules
// @access  Private
const getOrganizationModules = asyncHandler(async (req, res) => {
  const modules = await industryService.getOrganizationModules(
    req.params.organizationId,
  );

  const formattedModules = modules.map((mod) => ({
    id: mod.id,
    industry: {
      id: mod.industry.id,
      name: mod.industry.name,
      description: mod.industry.description,
    },
    enabled: mod.enabled,
    enabledAt: mod.enabledAt,
  }));

  res.json(formattedModules);
});

// @desc    Enable module for organization
// @route   POST /api/industries/organization/:organizationId/modules
// @access  Private (Admin)
const enableModule = asyncHandler(async (req, res) => {
  const { industryId } = req.body;

  if (!industryId) {
    return res.status(400).json({ message: "Industry ID is required" });
  }

  const module = await industryService.enableOrganizationModule(
    req.params.organizationId,
    industryId,
  );

  res.json({
    message: "Module enabled successfully",
    module,
  });
});

// @desc    Disable module for organization
// @route   DELETE /api/industries/organization/:organizationId/modules/:industryId
// @access  Private (Admin)
const disableModule = asyncHandler(async (req, res) => {
  const { industryId } = req.params;

  await industryService.disableOrganizationModule(
    req.params.organizationId,
    industryId,
  );

  res.json({ message: "Module disabled successfully" });
});

// @desc    Seed industries (for initial setup)
// @route   POST /api/industries/seed
// @access  Private (Super Admin)
const seedIndustries = asyncHandler(async (req, res) => {
  await industryService.seedIndustries();
  res.json({ message: "Industries seeded successfully" });
});

module.exports = {
  getAllIndustries,
  getIndustryById,
  getIndustryFeatures,
  getOrganizationModules,
  enableModule,
  disableModule,
  seedIndustries,
};
