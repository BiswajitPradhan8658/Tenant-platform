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
