import apiClient from './apiClient';

// Get activity logs
export const getActivityLogs = async (skip = 0, take = 20, filters = {}) => {
  const response = await apiClient.get('/trust/activity-logs', {
    params: { skip, take, ...filters },
  });
  return response.data;
};

// Get security status
export const getSecurityStatus = async () => {
  const response = await apiClient.get('/trust/security-status');
  return response.data;
};

// Export activity logs
export const exportActivityLogs = async (format = 'json', filters = {}) => {
  const response = await apiClient.get('/trust/activity-logs/export', {
    params: { format, ...filters },
    responseType: format === 'csv' ? 'blob' : 'json',
  });
  return response.data;
};

// ============================================
// CASE STUDIES
// ============================================

// Get all case studies
export const getAllCaseStudies = async (filters = {}) => {
  const response = await apiClient.get('/trust/case-studies', { params: filters });
  return response.data;
};

// Get case study by ID
export const getCaseStudyById = async (id) => {
  const response = await apiClient.get(`/trust/case-studies/${id}`);
  return response.data;
};

// Get case study by slug
export const getCaseStudyBySlug = async (slug) => {
  const response = await apiClient.get(`/trust/case-studies/slug/${slug}`);
  return response.data;
};

// ============================================
// SOCIAL PROOF
// ============================================

// Get social proof by country
export const getSocialProofByCountry = async (country) => {
  const response = await apiClient.get(`/trust/social-proof/${country}`);
  return response.data;
};

// Get all social proofs
export const getAllSocialProofs = async () => {
  const response = await apiClient.get('/trust/social-proof');
  return response.data;
};

// Get global social proof
export const getGlobalSocialProof = async () => {
  const response = await apiClient.get('/trust/social-proof/global');
  return response.data;
};
