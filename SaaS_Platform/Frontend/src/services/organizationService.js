/**
 * Organization Service
 * Handles all organization-related API calls
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

/**
 * Get current user's organizations
 * GET /organizations/my
 */
const getMyOrganizations = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/organizations/my`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      const error = await response.json();
      return {
        success: false,
        error: error.message || 'Failed to fetch organizations',
        status: response.status
      };
    }

    const data = await response.json();
    return {
      success: true,
      data: data.organizations || data,
      status: response.status
    };
  } catch (error) {
    console.error('Error fetching organizations:', error);
    return {
      success: false,
      error: error.message || 'Network error',
      isNetworkError: true
    };
  }
};

/**
 * Switch to a different organization
 * POST /auth/switch-organization
 * Request body: { organizationId: string }
 */
const switchOrganization = async (organizationId, token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/switch-organization`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ organizationId })
    });

    if (!response.ok) {
      const error = await response.json();
      return {
        success: false,
        error: error.message || 'Failed to switch organization',
        status: response.status
      };
    }

    const data = await response.json();
    return {
      success: true,
      data: data,
      status: response.status
    };
  } catch (error) {
    console.error('Error switching organization:', error);
    return {
      success: false,
      error: error.message || 'Network error',
      isNetworkError: true
    };
  }
};

/**
 * Get organization settings
 * GET /organizations/settings
 */
const getOrganizationSettings = async (organizationId, token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/organizations/${organizationId}/settings`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      const error = await response.json();
      return {
        success: false,
        error: error.message || 'Failed to fetch settings',
        status: response.status
      };
    }

    const data = await response.json();
    return {
      success: true,
      data: data,
      status: response.status
    };
  } catch (error) {
    console.error('Error fetching organization settings:', error);
    return {
      success: false,
      error: error.message || 'Network error',
      isNetworkError: true
    };
  }
};

/**
 * Get organization members
 * GET /organizations/:organizationId/members
 */
const getOrganizationMembers = async (organizationId, token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/organizations/${organizationId}/members`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      const error = await response.json();
      return {
        success: false,
        error: error.message || 'Failed to fetch members',
        status: response.status
      };
    }

    const data = await response.json();
    return {
      success: true,
      data: data.members || data,
      status: response.status
    };
  } catch (error) {
    console.error('Error fetching organization members:', error);
    return {
      success: false,
      error: error.message || 'Network error',
      isNetworkError: true
    };
  }
};

/**
 * Update organization settings
 * PUT /organizations/:organizationId/settings
 */
const updateOrganizationSettings = async (organizationId, settings, token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/organizations/${organizationId}/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(settings)
    });

    if (!response.ok) {
      const error = await response.json();
      return {
        success: false,
        error: error.message || 'Failed to update settings',
        status: response.status
      };
    }

    const data = await response.json();
    return {
      success: true,
      data: data,
      status: response.status
    };
  } catch (error) {
    console.error('Error updating organization settings:', error);
    return {
      success: false,
      error: error.message || 'Network error',
      isNetworkError: true
    };
  }
};

export const organizationService = {
  getMyOrganizations,
  switchOrganization,
  getOrganizationSettings,
  getOrganizationMembers,
  updateOrganizationSettings
};

export default organizationService;
