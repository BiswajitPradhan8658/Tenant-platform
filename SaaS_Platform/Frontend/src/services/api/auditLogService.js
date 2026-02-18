import apiClient from './apiClient';

// Get audit logs
export const getAuditLogs = async (organizationId, skip = 0, take = 20, filters = {}) => {
  const response = await apiClient.get(
    `/organizations/${organizationId}/audit-logs`,
    {
      params: { skip, take, ...filters },
    }
  );
  return response.data;
};

// Get audit logs by action type
export const getAuditLogsByActionType = async (organizationId, actionType, skip = 0, take = 20) => {
  const response = await apiClient.get(
    `/organizations/${organizationId}/audit-logs/action/${actionType}`,
    {
      params: { skip, take },
    }
  );
  return response.data;
};

// Get audit log stats
export const getAuditLogStats = async (organizationId) => {
  const response = await apiClient.get(
    `/organizations/${organizationId}/audit-logs/stats`
  );
  return response.data;
};
