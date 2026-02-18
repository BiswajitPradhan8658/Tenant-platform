import apiClient from './apiClient';

// Get logged-in user's organization
export const getCurrentUserOrganization = async () => {
  const response = await apiClient.get('/organizations/me');
  return response.data;
};

// Get organization settings
export const getOrganizationSettings = async () => {
  const response = await apiClient.get('/organizations/settings');
  return response.data;
};

// Update organization
export const updateOrganization = async (data) => {
  const response = await apiClient.put('/organizations/me', data);
  return response.data;
};

// Delete organization
export const deleteOrganization = async () => {
  const response = await apiClient.delete('/organizations/me');
  return response.data;
};

// Get all organizations (admin only)
export const getAllOrganizations = async () => {
  const response = await apiClient.get('/organizations/all');
  return response.data;
};
