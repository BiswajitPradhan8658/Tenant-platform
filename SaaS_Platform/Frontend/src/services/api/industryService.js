import apiClient from './apiClient';

// Get all industries
export const getAllIndustries = async () => {
  const response = await apiClient.get('/industries');
  return response.data;
};

// Get industry by ID
export const getIndustryById = async (id) => {
  const response = await apiClient.get(`/industries/${id}`);
  return response.data;
};

// Get industry features
export const getIndustryFeatures = async (name) => {
  const response = await apiClient.get(`/industries/${name}/features`);
  return response.data;
};
