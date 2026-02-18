import apiClient from './apiClient';

/**
 * User Management Service
 * Handles all user-related API calls including multi-org support, preferences, and recovery
 */

// Get organization users
export const getOrganizationUsers = async (organizationId) => {
  try {
    const response = await apiClient.get(`/users/organization/${organizationId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching organization users:', error);
    throw error;
  }
};

// Get user statistics
export const getUserStats = async (organizationId) => {
  try {
    const response = await apiClient.get(`/users/organization/${organizationId}/stats`);
    return response.data;
  } catch (error) {
    console.error('Error fetching user statistics:', error);
    throw error;
  }
};

// Get current user's organizations
export const getUserOrganizations = async () => {
  try {
    const response = await apiClient.get('/users/my-organizations');
    return response.data;
  } catch (error) {
    console.error('Error fetching user organizations:', error);
    throw error;
  }
};

// Get user by ID with their organizations
export const getUserWithOrganizations = async (userId) => {
  try {
    const response = await apiClient.get(`/users/${userId}/organizations`);
    return response.data;
  } catch (error) {
    console.error('Error fetching user organizations:', error);
    throw error;
  }
};

// Add user to organization
export const addUserToOrganization = async (userId, organizationId, role = 'USER') => {
  try {
    const response = await apiClient.post(`/users/${userId}/organizations/${organizationId}`, {
      role
    });
    return response.data;
  } catch (error) {
    console.error('Error adding user to organization:', error);
    throw error;
  }
};

// Remove user from organization
export const removeUserFromOrganization = async (userId, organizationId) => {
  try {
    const response = await apiClient.delete(
      `/users/${userId}/organizations/${organizationId}`
    );
    return response.data;
  } catch (error) {
    console.error('Error removing user from organization:', error);
    throw error;
  }
};

// Update user preferences (region, language)
export const updateUserPreferences = async (region, language) => {
  try {
    const response = await apiClient.put('/users/preferences', {
      region,
      language
    });
    return response.data;
  } catch (error) {
    console.error('Error updating user preferences:', error);
    throw error;
  }
};

// Change user role in specific organization
export const changeUserRoleInOrganization = async (userId, organizationId, newRole) => {
  try {
    const response = await apiClient.put(
      `/users/${userId}/organizations/${organizationId}/role`,
      {
        newRole
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error changing user role in organization:', error);
    throw error;
  }
};

// Update user status (ACTIVE, INACTIVE, DELETED, SUSPENDED)
export const updateUserStatus = async (userId, status) => {
  try {
    const response = await apiClient.put(`/users/${userId}/status`, {
      status
    });
    return response.data;
  } catch (error) {
    console.error('Error updating user status:', error);
    throw error;
  }
};

// Delete user (soft delete)
export const deleteUserAccount = async (userId) => {
  try {
    const response = await apiClient.delete(`/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};

// Recover deleted user
export const recoverUserAccount = async (userId, recoveryToken) => {
  try {
    const response = await apiClient.post(`/users/${userId}/recover`, {
      recoveryToken
    });
    return response.data;
  } catch (error) {
    console.error('Error recovering user:', error);
    throw error;
  }
};

// Get available regions
export const getAvailableRegions = async () => {
  try {
    const response = await apiClient.get('/users/settings/regions');
    return response.data;
  } catch (error) {
    console.error('Error fetching regions:', error);
    throw error;
  }
};

// Get available languages
export const getAvailableLanguages = async () => {
  try {
    const response = await apiClient.get('/users/settings/languages');
    return response.data;
  } catch (error) {
    console.error('Error fetching languages:', error);
    throw error;
  }
};

// Get managed users (legacy)
export const getManagedUsers = async () => {
  try {
    const response = await apiClient.get('/users/managed-users');
    return response.data;
  } catch (error) {
    console.error('Error fetching managed users:', error);
    throw error;
  }
};

// Change user role (global, legacy)
export const changeUserRole = async (targetUserId, newRole) => {
  try {
    const response = await apiClient.post('/users/change-role', {
      targetUserId,
      newRole
    });
    return response.data;
  } catch (error) {
    console.error('Error changing user role:', error);
    throw error;
  }
};
