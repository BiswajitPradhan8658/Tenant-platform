import apiClient from './apiClient';

// Generate referral code
export const generateReferralCode = async () => {
  const response = await apiClient.post('/referrals/generate');
  return response.data;
};

// Validate referral code
export const validateReferralCode = async (code) => {
  const response = await apiClient.get(`/referrals/validate/${code}`);
  return response.data;
};

// Get referral details
export const getReferralDetails = async (code) => {
  const response = await apiClient.get(`/referrals/${code}`);
  return response.data;
};

// Get referrals made
export const getMyReferrals = async (limit = 10, offset = 0, status = null) => {
  const params = { limit, offset };
  if (status) params.status = status;

  const response = await apiClient.get('/referrals/made', { params });
  return response.data;
};

// Get referrals received
export const getReceivedReferrals = async (limit = 10, offset = 0, status = null) => {
  const params = { limit, offset };
  if (status) params.status = status;

  const response = await apiClient.get('/referrals/received', { params });
  return response.data;
};

// Get referral statistics
export const getReferralStatistics = async () => {
  const response = await apiClient.get('/referrals/stats');
  return response.data;
};

// Create referral record
export const createReferralRecord = async (referralCode) => {
  const response = await apiClient.post('/referrals/create', {
    referralCode,
  });
  return response.data;
};

// Complete reward
export const completeReward = async (referralId) => {
  const response = await apiClient.patch(`/referrals/${referralId}/complete`);
  return response.data;
};

// Fail reward
export const failReward = async (referralId) => {
  const response = await apiClient.patch(`/referrals/${referralId}/fail`);
  return response.data;
};
