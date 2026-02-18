import apiClient from './apiClient';

// Get list of managed users
export const getManagedUsers = async () => {
  const response = await apiClient.get('/users/managed-users');
  return response.data;
};

// Change user role
export const changeUserRole = async (userId, newRole) => {
  const response = await apiClient.post('/users/change-role', {
    userId,
    newRole,
  });
  return response.data;
};
