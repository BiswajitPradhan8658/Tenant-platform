import apiClient from "./apiClient";

const getFlagsArray = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.flags)) return payload.flags;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

// Check if feature is enabled
export const checkFeatureEnabled = async (featureName) => {
  const response = await apiClient.get(`/features/check/${featureName}`);
  return response.data;
};

// Get all feature flags (admin only)
export const getAllFeatureFlags = async () => {
  const response = await apiClient.get("/features/admin/flags");
  return getFlagsArray(response.data);
};

// Get specific feature flag
export const getFeatureFlag = async (featureName) => {
  const response = await apiClient.get(`/features/admin/flags/${featureName}`);
  return response.data;
};

// Create feature flag (admin only)
export const createFeatureFlag = async (
  name,
  enabled = false,
  rolloutRegions = [],
) => {
  const response = await apiClient.post("/features/admin/flags", {
    name,
    enabled,
    rolloutRegions,
  });
  return response.data;
};

// Update feature flag (admin only)
export const updateFeatureFlag = async (featureName, data) => {
  const response = await apiClient.put(
    `/features/admin/flags/${featureName}`,
    data,
  );
  return response.data;
};

// Delete feature flag (admin only)
export const deleteFeatureFlag = async (featureName) => {
  const response = await apiClient.delete(
    `/features/admin/flags/${featureName}`,
  );
  return response.data;
};

// Enable feature flag (admin only)
export const enableFeatureFlag = async (featureName) => {
  // Backend uses POST for enable/disable
  const response = await apiClient.post(
    `/features/admin/flags/${featureName}/enable`,
  );
  return response.data;
};

// Disable feature flag (admin only)
export const disableFeatureFlag = async (featureName) => {
  const response = await apiClient.post(
    `/features/admin/flags/${featureName}/disable`,
  );
  return response.data;
};
