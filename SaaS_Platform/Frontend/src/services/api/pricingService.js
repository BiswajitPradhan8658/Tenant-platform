import apiClient from './apiClient';

// Get all regional pricing
export const getAllRegionalPricing = async () => {
  const response = await apiClient.get('/pricing');
  return response.data;
};

// Get localized pricing for a country
export const getLocalizedPricing = async (country, plan = 'PRO') => {
  const response = await apiClient.get(`/pricing/${country}`, { params: { plan } });
  return response.data;
};

// Convert currency
export const convertCurrency = async (amount, from, to) => {
  const response = await apiClient.post('/pricing/convert', { amount, from, to });
  return response.data;
};
