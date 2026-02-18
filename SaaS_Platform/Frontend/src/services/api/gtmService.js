import apiClient from './apiClient';

// Get region metrics (SUPER_ADMIN only)
export const getRegionMetrics = async (startDate = null, endDate = null) => {
  const params = {};
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;

  const response = await apiClient.get('/gtm/region-metrics', { params });
  return response.data;
};

// Get referral metrics (SUPER_ADMIN only)
export const getReferralMetrics = async (status = null, startDate = null, endDate = null) => {
  const params = {};
  if (status) params.status = status;
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;

  const response = await apiClient.get('/gtm/referrals', { params });
  return response.data;
};

// Get GTM dashboard (SUPER_ADMIN only)
export const getGTMDashboard = async () => {
  const response = await apiClient.get('/gtm/dashboard');
  return response.data;
};
