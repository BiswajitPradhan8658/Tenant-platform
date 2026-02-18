const prisma = require("../config/prismaClient");

/**
 * Feature Flag Service
 * Manages feature flags for gradual rollouts and A/B testing
 */

// Cache for feature flags (expires every 5 minutes)
let featureFlagCache = {};
let cacheTimestamp = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/**
 * Get all feature flags from database (with cache)
 * @returns {Promise<object>} Map of feature name to feature flag object
 */
const getAllFeatureFlags = async () => {
  const now = Date.now();

  // Return cached flags if still fresh
  if (cacheTimestamp && now - cacheTimestamp < CACHE_DURATION) {
    return featureFlagCache;
  }

  try {
    const flags = await prisma.featureFlag.findMany();

    // Build cache map
    featureFlagCache = {};
    flags.forEach((flag) => {
      featureFlagCache[flag.name] = flag;
    });

    cacheTimestamp = now;
    return featureFlagCache;
  } catch (error) {
    console.error("Error fetching feature flags:", error);
    return {};
  }
};

/**
 * Check if a feature is enabled for a specific country
 *
 * @param {string} featureName - Name of the feature flag
 * @param {string} countryCode - ISO 3166-1 alpha-2 country code (e.g., 'US', 'GB', 'AU')
 * @returns {Promise<boolean>} True if feature is enabled for the country
 *
 * Logic:
 * 1. Feature must be globally enabled
 * 2. Check if country is in disabledCountries (blacklist) - if yes, feature is disabled
 * 3. If enabledCountries is specified, country must be included
 * 4. Otherwise, feature is enabled (unless in rolloutRegions which must match)
 */
const isFeatureEnabledForCountry = async (featureName, countryCode) => {
  try {
    // Get all flags (from cache or DB)
    const flags = await getAllFeatureFlags();

    // Feature doesn't exist - consider disabled
    if (!flags[featureName]) {
      console.warn(`Feature flag not found: ${featureName}`);
      return false;
    }

    const featureFlag = flags[featureName];

    // Feature is globally disabled
    if (!featureFlag.enabled) {
      return false;
    }

    // Normalize country code to uppercase
    const country = (countryCode || "GLOBAL").toUpperCase();

    // Check if country is in disabled list (blacklist)
    if (
      featureFlag.disabledCountries &&
      featureFlag.disabledCountries.length > 0
    ) {
      if (featureFlag.disabledCountries.includes(country)) {
        return false; // Country is explicitly disabled
      }
    }

    // If enabledCountries is specified, check if country is in the list
    if (
      featureFlag.enabledCountries &&
      featureFlag.enabledCountries.length > 0
    ) {
      const isEnabled =
        featureFlag.enabledCountries.includes(country) ||
        featureFlag.enabledCountries.includes("GLOBAL");
      if (!isEnabled) {
        return false; // Country not in enabled list
      }
    }

    // Check rollout regions for regional restrictions
    if (featureFlag.rolloutRegions && featureFlag.rolloutRegions.length > 0) {
      const isRolledOut = featureFlag.rolloutRegions.some((region) => {
        if (region === "*" || region === "GLOBAL") {
          return true; // Wildcard matches all
        }
        // Support both exact match and continent matching (e.g., EU_*)
        return region === country || country.startsWith(region);
      });

      return isRolledOut;
    }

    // Feature is enabled by default
    return true;
  } catch (error) {
    console.error("Error checking feature flag for country:", error);
    // Fail secure - disable feature on error
    return false;
  }
};

/**
 * Check if a feature is enabled for an organization
 *
 * @param {string} featureName - Name of the feature flag
 * @param {object} organization - Organization object with region/location info
 * @returns {Promise<boolean>} True if feature is enabled for organization
 *
 * Logic:
 * 1. Feature must be globally enabled
 * 2. If rolloutRegions is empty, feature is enabled everywhere
 * 3. If rolloutRegions is specified, organization region must be included
 */
const isFeatureEnabled = async (featureName, organization) => {
  try {
    // Use country-specific check with organization's country
    const countryCode =
      organization?.country || organization?.complianceRegion || "GLOBAL";
    return await isFeatureEnabledForCountry(featureName, countryCode);
  } catch (error) {
    console.error("Error checking feature flag:", error);
    // Fail secure - disable feature on error
    return false;
  }
};

/**
 * Get feature flag status
 * @param {string} featureName - Name of the feature flag
 * @returns {Promise<object>} Feature flag object or null
 */
const getFeatureFlag = async (featureName) => {
  try {
    const flags = await getAllFeatureFlags();
    return flags[featureName] || null;
  } catch (error) {
    console.error("Error getting feature flag:", error);
    return null;
  }
};

/**
 * Create a new feature flag
 * @param {string} name - Feature name
 * @param {boolean} enabled - Is feature enabled
 * @param {string[]} rolloutRegions - Regions for rollout
 * @returns {Promise<object>} Created feature flag
 */
const createFeatureFlag = async (
  name,
  enabled = false,
  rolloutRegions = [],
) => {
  try {
    const featureFlag = await prisma.featureFlag.create({
      data: {
        name,
        enabled,
        rolloutRegions: rolloutRegions || [],
      },
    });

    // Invalidate cache
    cacheTimestamp = 0;

    return featureFlag;
  } catch (error) {
    console.error("Error creating feature flag:", error);
    throw error;
  }
};

/**
 * Update a feature flag
 * @param {string} name - Feature name
 * @param {boolean} enabled - Is feature enabled
 * @param {string[]} rolloutRegions - Regions for rollout
 * @returns {Promise<object>} Updated feature flag
 */
const updateFeatureFlag = async (name, enabled, rolloutRegions) => {
  try {
    const featureFlag = await prisma.featureFlag.update({
      where: { name },
      data: {
        ...(enabled !== undefined && { enabled }),
        ...(rolloutRegions && { rolloutRegions }),
      },
    });

    // Invalidate cache
    cacheTimestamp = 0;

    return featureFlag;
  } catch (error) {
    console.error("Error updating feature flag:", error);
    throw error;
  }
};

/**
 * Delete a feature flag
 * @param {string} name - Feature name
 * @returns {Promise<object>} Deleted feature flag
 */
const deleteFeatureFlag = async (name) => {
  try {
    const featureFlag = await prisma.featureFlag.delete({
      where: { name },
    });

    // Invalidate cache
    cacheTimestamp = 0;

    return featureFlag;
  } catch (error) {
    console.error("Error deleting feature flag:", error);
    throw error;
  }
};

/**
 * Enable a feature flag
 * @param {string} name - Feature name
 * @returns {Promise<object>} Updated feature flag
 */
const enableFeature = async (name) => {
  return updateFeatureFlag(name, true, undefined);
};

/**
 * Disable a feature flag
 * @param {string} name - Feature name
 * @returns {Promise<object>} Updated feature flag
 */
const disableFeature = async (name) => {
  return updateFeatureFlag(name, false, undefined);
};

/**
 * Add region to feature flag rollout
 * @param {string} name - Feature name
 * @param {string} region - Region to add
 * @returns {Promise<object>} Updated feature flag
 */
const addRegionToRollout = async (name, region) => {
  try {
    const flag = await prisma.featureFlag.findUnique({ where: { name } });

    if (!flag) {
      throw new Error(`Feature flag not found: ${name}`);
    }

    const regions = Array.from(
      new Set([...(flag.rolloutRegions || []), region]),
    );

    return updateFeatureFlag(name, undefined, regions);
  } catch (error) {
    console.error("Error adding region to rollout:", error);
    throw error;
  }
};

/**
 * Remove region from feature flag rollout
 * @param {string} name - Feature name
 * @param {string} region - Region to remove
 * @returns {Promise<object>} Updated feature flag
 */
const removeRegionFromRollout = async (name, region) => {
  try {
    const flag = await prisma.featureFlag.findUnique({ where: { name } });

    if (!flag) {
      throw new Error(`Feature flag not found: ${name}`);
    }

    const regions = (flag.rolloutRegions || []).filter((r) => r !== region);

    return updateFeatureFlag(name, undefined, regions);
  } catch (error) {
    console.error("Error removing region from rollout:", error);
    throw error;
  }
};

/**
 * Enable a feature for specific countries (whitelist)
 * @param {string} name - Feature name
 * @param {string[]} countries - Array of country codes (ISO 3166-1 alpha-2)
 * @returns {Promise<object>} Updated feature flag
 */
const enableFeatureForCountries = async (name, countries = []) => {
  try {
    const flag = await prisma.featureFlag.findUnique({ where: { name } });

    if (!flag) {
      throw new Error(`Feature flag not found: ${name}`);
    }

    // Normalize country codes to uppercase and remove duplicates
    const normalizedCountries = Array.from(
      new Set(countries.map((c) => (c || "GLOBAL").toUpperCase())),
    );

    const featureFlag = await prisma.featureFlag.update({
      where: { name },
      data: {
        enabledCountries: normalizedCountries,
        // Clear disabled countries if enabling specific countries
        disabledCountries: [],
      },
    });

    // Invalidate cache
    cacheTimestamp = 0;

    return featureFlag;
  } catch (error) {
    console.error("Error enabling feature for countries:", error);
    throw error;
  }
};

/**
 * Disable a feature for specific countries (blacklist)
 * @param {string} name - Feature name
 * @param {string[]} countries - Array of country codes (ISO 3166-1 alpha-2)
 * @returns {Promise<object>} Updated feature flag
 */
const disableFeatureForCountries = async (name, countries = []) => {
  try {
    const flag = await prisma.featureFlag.findUnique({ where: { name } });

    if (!flag) {
      throw new Error(`Feature flag not found: ${name}`);
    }

    // Normalize country codes to uppercase and remove duplicates
    const normalizedCountries = Array.from(
      new Set(countries.map((c) => (c || "GLOBAL").toUpperCase())),
    );

    const featureFlag = await prisma.featureFlag.update({
      where: { name },
      data: {
        disabledCountries: normalizedCountries,
      },
    });

    // Invalidate cache
    cacheTimestamp = 0;

    return featureFlag;
  } catch (error) {
    console.error("Error disabling feature for countries:", error);
    throw error;
  }
};

/**
 * Add a country to feature's enabled list
 * @param {string} name - Feature name
 * @param {string} country - Country code to add
 * @returns {Promise<object>} Updated feature flag
 */
const addCountryToEnabled = async (name, country) => {
  try {
    const flag = await prisma.featureFlag.findUnique({ where: { name } });

    if (!flag) {
      throw new Error(`Feature flag not found: ${name}`);
    }

    const countryCode = (country || "GLOBAL").toUpperCase();
    const enabledCountries = Array.from(
      new Set([...(flag.enabledCountries || []), countryCode]),
    );

    const featureFlag = await prisma.featureFlag.update({
      where: { name },
      data: {
        enabledCountries,
        // Remove from disabled list if adding to enabled
        disabledCountries: (flag.disabledCountries || []).filter(
          (c) => c !== countryCode,
        ),
      },
    });

    // Invalidate cache
    cacheTimestamp = 0;

    return featureFlag;
  } catch (error) {
    console.error("Error adding country to enabled list:", error);
    throw error;
  }
};

/**
 * Remove a country from feature's enabled list
 * @param {string} name - Feature name
 * @param {string} country - Country code to remove
 * @returns {Promise<object>} Updated feature flag
 */
const removeCountryFromEnabled = async (name, country) => {
  try {
    const flag = await prisma.featureFlag.findUnique({ where: { name } });

    if (!flag) {
      throw new Error(`Feature flag not found: ${name}`);
    }

    const countryCode = (country || "GLOBAL").toUpperCase();
    const enabledCountries = (flag.enabledCountries || []).filter(
      (c) => c !== countryCode,
    );

    const featureFlag = await prisma.featureFlag.update({
      where: { name },
      data: { enabledCountries },
    });

    // Invalidate cache
    cacheTimestamp = 0;

    return featureFlag;
  } catch (error) {
    console.error("Error removing country from enabled list:", error);
    throw error;
  }
};

/**
 * Add a country to feature's disabled list (blacklist)
 * @param {string} name - Feature name
 * @param {string} country - Country code to blacklist
 * @returns {Promise<object>} Updated feature flag
 */
const addCountryToDisabled = async (name, country) => {
  try {
    const flag = await prisma.featureFlag.findUnique({ where: { name } });

    if (!flag) {
      throw new Error(`Feature flag not found: ${name}`);
    }

    const countryCode = (country || "GLOBAL").toUpperCase();
    const disabledCountries = Array.from(
      new Set([...(flag.disabledCountries || []), countryCode]),
    );

    const featureFlag = await prisma.featureFlag.update({
      where: { name },
      data: { disabledCountries },
    });

    // Invalidate cache
    cacheTimestamp = 0;

    return featureFlag;
  } catch (error) {
    console.error("Error adding country to disabled list:", error);
    throw error;
  }
};

/**
 * Remove a country from feature's disabled list
 * @param {string} name - Feature name
 * @param {string} country - Country code to remove from blacklist
 * @returns {Promise<object>} Updated feature flag
 */
const removeCountryFromDisabled = async (name, country) => {
  try {
    const flag = await prisma.featureFlag.findUnique({ where: { name } });

    if (!flag) {
      throw new Error(`Feature flag not found: ${name}`);
    }

    const countryCode = (country || "GLOBAL").toUpperCase();
    const disabledCountries = (flag.disabledCountries || []).filter(
      (c) => c !== countryCode,
    );

    const featureFlag = await prisma.featureFlag.update({
      where: { name },
      data: { disabledCountries },
    });

    // Invalidate cache
    cacheTimestamp = 0;

    return featureFlag;
  } catch (error) {
    console.error("Error removing country from disabled list:", error);
    throw error;
  }
};

/**
 * Clear feature flag cache (for testing or manual refresh)
 */
const clearCache = () => {
  featureFlagCache = {};
  cacheTimestamp = 0;
};

module.exports = {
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
  clearCache,
};
