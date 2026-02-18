const {
  isFeatureEnabled,
  isFeatureEnabledForCountry,
  getFeatureFlag,
  getAllFeatureFlags,
  createFeatureFlag,
  updateFeatureFlag,
  deleteFeatureFlag,
  enableFeature,
  disableFeature,
  addRegionToRollout,
  removeRegionFromRollout,
  enableFeatureForCountries,
  disableFeatureForCountries,
  addCountryToEnabled,
  removeCountryFromEnabled,
  addCountryToDisabled,
  removeCountryFromDisabled,
} = require("../services/featureFlagService");
const asyncHandler = require("../utils/asyncHandler");
const prisma = require("../config/prismaClient");

/**
 * Feature Flag Controller
 * Manages feature flags for admins and access checks for users
 */

/**
 * Check if feature is enabled for user's organization
 * GET /api/features/check/:featureName
 */
const checkFeatureEnabled = asyncHandler(async (req, res) => {
  const { featureName } = req.params;
  const organizationId = req.user?.organizationId;

  if (!featureName) {
    return res.status(400).json({ message: "Feature name is required" });
  }

  // SUPER_ADMIN can check any feature (always returns true for convenience)
  // In real scenarios, might want to check actual feature status
  if (req.user?.role === "SUPER_ADMIN") {
    return res.status(200).json({
      featureName,
      enabled: true,
      message: "Feature enabled for SUPER_ADMIN",
    });
  }

  try {
    // Get organization with region info
    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
      select: { id: true, complianceRegion: true, country: true },
    });

    if (!organization) {
      return res.status(404).json({ message: "Organization not found" });
    }

    const enabled = await isFeatureEnabled(featureName, organization);

    res.status(200).json({
      featureName,
      enabled,
      organizationId,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error checking feature:", error);
    res
      .status(500)
      .json({ message: "Failed to check feature", error: error.message });
  }
});

/**
 * Get all feature flags (ADMIN only)
 * GET /api/features/admin/flags
 */
const getAllFlags = asyncHandler(async (req, res) => {
  try {
    const flags = await getAllFeatureFlags();

    res.status(200).json({
      message: "Feature flags retrieved successfully",
      flags: Object.values(flags),
      count: Object.keys(flags).length,
    });
  } catch (error) {
    console.error("Error getting feature flags:", error);
    res
      .status(500)
      .json({ message: "Failed to get feature flags", error: error.message });
  }
});

/**
 * Get specific feature flag details (ADMIN only)
 * GET /api/features/admin/flags/:featureName
 */
const getFlag = asyncHandler(async (req, res) => {
  const { featureName } = req.params;

  try {
    const flag = await getFeatureFlag(featureName);

    if (!flag) {
      return res
        .status(404)
        .json({ message: `Feature flag not found: ${featureName}` });
    }

    res.status(200).json({
      message: "Feature flag retrieved successfully",
      flag,
    });
  } catch (error) {
    console.error("Error getting feature flag:", error);
    res
      .status(500)
      .json({ message: "Failed to get feature flag", error: error.message });
  }
});

/**
 * Create a new feature flag (ADMIN only)
 * POST /api/features/admin/flags
 */
const createFlag = asyncHandler(async (req, res) => {
  const { name, enabled = false, rolloutRegions = [] } = req.body;

  // Validate required fields
  if (!name || typeof name !== "string") {
    return res
      .status(400)
      .json({ message: "Feature name is required and must be a string" });
  }

  if (!Array.isArray(rolloutRegions)) {
    return res
      .status(400)
      .json({ message: "Rollout regions must be an array" });
  }

  try {
    const featureFlag = await createFeatureFlag(name, enabled, rolloutRegions);

    res.status(201).json({
      message: "Feature flag created successfully",
      flag: featureFlag,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res
        .status(400)
        .json({ message: `Feature flag already exists: ${name}` });
    }
    console.error("Error creating feature flag:", error);
    res
      .status(500)
      .json({ message: "Failed to create feature flag", error: error.message });
  }
});

/**
 * Update a feature flag (ADMIN only)
 * PUT /api/features/admin/flags/:featureName
 */
const updateFlag = asyncHandler(async (req, res) => {
  const { featureName } = req.params;
  const { enabled, rolloutRegions } = req.body;

  if (enabled === undefined && !rolloutRegions) {
    return res
      .status(400)
      .json({ message: "Provide enabled status or rolloutRegions to update" });
  }

  if (rolloutRegions && !Array.isArray(rolloutRegions)) {
    return res
      .status(400)
      .json({ message: "Rollout regions must be an array" });
  }

  try {
    const featureFlag = await updateFeatureFlag(
      featureName,
      enabled,
      rolloutRegions,
    );

    res.status(200).json({
      message: "Feature flag updated successfully",
      flag: featureFlag,
    });
  } catch (error) {
    console.error("Error updating feature flag:", error);
    res
      .status(500)
      .json({ message: "Failed to update feature flag", error: error.message });
  }
});

/**
 * Delete a feature flag (ADMIN only)
 * DELETE /api/features/admin/flags/:featureName
 */
const deleteFlag = asyncHandler(async (req, res) => {
  const { featureName } = req.params;

  try {
    const featureFlag = await deleteFeatureFlag(featureName);

    res.status(200).json({
      message: "Feature flag deleted successfully",
      flag: featureFlag,
    });
  } catch (error) {
    console.error("Error deleting feature flag:", error);
    res
      .status(500)
      .json({ message: "Failed to delete feature flag", error: error.message });
  }
});

/**
 * Enable a feature flag (ADMIN only)
 * POST /api/features/admin/flags/:featureName/enable
 */
const enableFlag = asyncHandler(async (req, res) => {
  const { featureName } = req.params;

  try {
    const featureFlag = await enableFeature(featureName);

    res.status(200).json({
      message: `Feature flag enabled: ${featureName}`,
      flag: featureFlag,
    });
  } catch (error) {
    console.error("Error enabling feature flag:", error);
    res
      .status(500)
      .json({ message: "Failed to enable feature flag", error: error.message });
  }
});

/**
 * Disable a feature flag (ADMIN only)
 * POST /api/features/admin/flags/:featureName/disable
 */
const disableFlag = asyncHandler(async (req, res) => {
  const { featureName } = req.params;

  try {
    const featureFlag = await disableFeature(featureName);

    res.status(200).json({
      message: `Feature flag disabled: ${featureName}`,
      flag: featureFlag,
    });
  } catch (error) {
    console.error("Error disabling feature flag:", error);
    res
      .status(500)
      .json({
        message: "Failed to disable feature flag",
        error: error.message,
      });
  }
});

/**
 * Add region to feature flag rollout (ADMIN only)
 * POST /api/features/admin/flags/:featureName/regions/add
 */
const addRegion = asyncHandler(async (req, res) => {
  const { featureName } = req.params;
  const { region } = req.body;

  if (!region || typeof region !== "string") {
    return res
      .status(400)
      .json({ message: "Region is required and must be a string" });
  }

  try {
    const featureFlag = await addRegionToRollout(featureName, region);

    res.status(200).json({
      message: `Region added to feature rollout: ${featureName}`,
      flag: featureFlag,
    });
  } catch (error) {
    console.error("Error adding region:", error);
    res
      .status(500)
      .json({ message: "Failed to add region", error: error.message });
  }
});

/**
 * Remove region from feature flag rollout (ADMIN only)
 * POST /api/features/admin/flags/:featureName/regions/remove
 */
const removeRegion = asyncHandler(async (req, res) => {
  const { featureName } = req.params;
  const { region } = req.body;

  if (!region || typeof region !== "string") {
    return res
      .status(400)
      .json({ message: "Region is required and must be a string" });
  }

  try {
    const featureFlag = await removeRegionFromRollout(featureName, region);

    res.status(200).json({
      message: `Region removed from feature rollout: ${featureName}`,
      flag: featureFlag,
    });
  } catch (error) {
    console.error("Error removing region:", error);
    res
      .status(500)
      .json({ message: "Failed to remove region", error: error.message });
  }
});

/**
 * Check if feature is enabled for a specific country
 * GET /api/features/check/:featureName/country/:countryCode
 */
const checkFeatureEnabledForCountry = asyncHandler(async (req, res) => {
  const { featureName, countryCode } = req.params;

  if (!featureName || !countryCode) {
    return res
      .status(400)
      .json({ message: "Feature name and country code are required" });
  }

  try {
    const enabled = await isFeatureEnabledForCountry(featureName, countryCode);

    res.status(200).json({
      featureName,
      countryCode: (countryCode || "GLOBAL").toUpperCase(),
      enabled,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error checking feature for country:", error);
    res
      .status(500)
      .json({ message: "Failed to check feature", error: error.message });
  }
});

/**
 * Enable a feature for specific countries (ADMIN only)
 * PUT /api/features/admin/flags/:featureName/countries/enable
 */
const enableCountries = asyncHandler(async (req, res) => {
  const { featureName } = req.params;
  const { countries = [] } = req.body;

  if (!Array.isArray(countries)) {
    return res
      .status(400)
      .json({ message: "Countries must be an array of country codes" });
  }

  if (countries.length === 0) {
    return res
      .status(400)
      .json({ message: "At least one country code is required" });
  }

  try {
    const featureFlag = await enableFeatureForCountries(featureName, countries);

    res.status(200).json({
      message: `Feature ${featureName} enabled for countries: ${countries.join(", ")}`,
      flag: featureFlag,
    });
  } catch (error) {
    console.error("Error enabling feature for countries:", error);
    res
      .status(500)
      .json({
        message: "Failed to enable feature for countries",
        error: error.message,
      });
  }
});

/**
 * Disable a feature for specific countries (ADMIN only)
 * PUT /api/features/admin/flags/:featureName/countries/disable
 */
const disableCountries = asyncHandler(async (req, res) => {
  const { featureName } = req.params;
  const { countries = [] } = req.body;

  if (!Array.isArray(countries)) {
    return res
      .status(400)
      .json({ message: "Countries must be an array of country codes" });
  }

  if (countries.length === 0) {
    return res
      .status(400)
      .json({ message: "At least one country code is required" });
  }

  try {
    const featureFlag = await disableFeatureForCountries(
      featureName,
      countries,
    );

    res.status(200).json({
      message: `Feature ${featureName} disabled for countries: ${countries.join(", ")}`,
      flag: featureFlag,
    });
  } catch (error) {
    console.error("Error disabling feature for countries:", error);
    res
      .status(500)
      .json({
        message: "Failed to disable feature for countries",
        error: error.message,
      });
  }
});

/**
 * Add a country to feature's enabled list (ADMIN only)
 * POST /api/features/admin/flags/:featureName/countries/add-enabled
 */
const addCountryEnabled = asyncHandler(async (req, res) => {
  const { featureName } = req.params;
  const { country } = req.body;

  if (!country || typeof country !== "string") {
    return res
      .status(400)
      .json({ message: "Country code is required and must be a string" });
  }

  try {
    const featureFlag = await addCountryToEnabled(featureName, country);

    res.status(200).json({
      message: `Country ${country.toUpperCase()} added to enabled list for ${featureName}`,
      flag: featureFlag,
    });
  } catch (error) {
    console.error("Error adding country to enabled list:", error);
    res
      .status(500)
      .json({ message: "Failed to add country", error: error.message });
  }
});

/**
 * Remove a country from feature's enabled list (ADMIN only)
 * POST /api/features/admin/flags/:featureName/countries/remove-enabled
 */
const removeCountryEnabled = asyncHandler(async (req, res) => {
  const { featureName } = req.params;
  const { country } = req.body;

  if (!country || typeof country !== "string") {
    return res
      .status(400)
      .json({ message: "Country code is required and must be a string" });
  }

  try {
    const featureFlag = await removeCountryFromEnabled(featureName, country);

    res.status(200).json({
      message: `Country ${country.toUpperCase()} removed from enabled list for ${featureName}`,
      flag: featureFlag,
    });
  } catch (error) {
    console.error("Error removing country from enabled list:", error);
    res
      .status(500)
      .json({ message: "Failed to remove country", error: error.message });
  }
});

/**
 * Add a country to feature's disabled list (blacklist) (ADMIN only)
 * POST /api/features/admin/flags/:featureName/countries/add-disabled
 */
const addCountryDisabled = asyncHandler(async (req, res) => {
  const { featureName } = req.params;
  const { country } = req.body;

  if (!country || typeof country !== "string") {
    return res
      .status(400)
      .json({ message: "Country code is required and must be a string" });
  }

  try {
    const featureFlag = await addCountryToDisabled(featureName, country);

    res.status(200).json({
      message: `Country ${country.toUpperCase()} added to disabled list for ${featureName}`,
      flag: featureFlag,
    });
  } catch (error) {
    console.error("Error adding country to disabled list:", error);
    res
      .status(500)
      .json({
        message: "Failed to add country to disabled list",
        error: error.message,
      });
  }
});

/**
 * Remove a country from feature's disabled list (ADMIN only)
 * POST /api/features/admin/flags/:featureName/countries/remove-disabled
 */
const removeCountryDisabled = asyncHandler(async (req, res) => {
  const { featureName } = req.params;
  const { country } = req.body;

  if (!country || typeof country !== "string") {
    return res
      .status(400)
      .json({ message: "Country code is required and must be a string" });
  }

  try {
    const featureFlag = await removeCountryFromDisabled(featureName, country);

    res.status(200).json({
      message: `Country ${country.toUpperCase()} removed from disabled list for ${featureName}`,
      flag: featureFlag,
    });
  } catch (error) {
    console.error("Error removing country from disabled list:", error);
    res
      .status(500)
      .json({
        message: "Failed to remove country from disabled list",
        error: error.message,
      });
  }
});

module.exports = {
  checkFeatureEnabled,
  checkFeatureEnabledForCountry,
  getAllFlags,
  getFlag,
  createFlag,
  updateFlag,
  deleteFlag,
  enableFlag,
  disableFlag,
  addRegion,
  removeRegion,
  enableCountries,
  disableCountries,
  addCountryEnabled,
  removeCountryEnabled,
  addCountryDisabled,
  removeCountryDisabled,
};
