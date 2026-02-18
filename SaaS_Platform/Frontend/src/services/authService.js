/**
 * Auth Service
 * Handles authentication API calls and JWT management
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

/**
 * Login user
 * POST /auth/login
 */
const login = async (email, password) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
      const error = await response.json();
      return {
        success: false,
        error: error.message || 'Login failed',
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
    console.error('Login error:', error);
    return {
      success: false,
      error: error.message || 'Network error',
      isNetworkError: true
    };
  }
};

/**
 * Signup user
 * POST /auth/signup
 */
const signup = async (firstName, lastName, email, password, organizationName) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        password,
        organizationName
      })
    });

    if (!response.ok) {
      const error = await response.json();
      return {
        success: false,
        error: error.message || 'Signup failed',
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
    console.error('Signup error:', error);
    return {
      success: false,
      error: error.message || 'Network error',
      isNetworkError: true
    };
  }
};

/**
 * Refresh token
 * POST /auth/refresh
 */
const refreshToken = async (currentToken) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${currentToken}`
      }
    });

    if (!response.ok) {
      const error = await response.json();
      return {
        success: false,
        error: error.message || 'Token refresh failed',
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
    console.error('Token refresh error:', error);
    return {
      success: false,
      error: error.message || 'Network error',
      isNetworkError: true
    };
  }
};

/**
 * Get current user
 * GET /auth/me
 */
const getCurrentUser = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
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
        error: error.message || 'Failed to fetch user',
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
    console.error('Get user error:', error);
    return {
      success: false,
      error: error.message || 'Network error',
      isNetworkError: true
    };
  }
};

/**
 * Logout
 * POST /auth/logout
 */
const logout = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    // Return success regardless of response status for logout
    return { success: true };
  } catch (error) {
    console.error('Logout error:', error);
    // Still return success to allow local logout even if API fails
    return { success: true };
  }
};

export const authService = {
  login,
  signup,
  refreshToken,
  getCurrentUser,
  logout
};

export default authService;
