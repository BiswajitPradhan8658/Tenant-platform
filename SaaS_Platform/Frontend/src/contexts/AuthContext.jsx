import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

/**
 * AuthContext
 * Manages authentication state, user info, active organization, and token management
 * 
 * Provides:
 * - User authentication state
 * - Active organization context
 * - Token management
 * - Organization switching
 * - Logout functionality
 */
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Auth state
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [activeOrganization, setActiveOrganization] = useState(null);
  const [organizations, setOrganizations] = useState([]);
  
  // UI state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize from localStorage on mount
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        const storedOrgId = localStorage.getItem('activeOrganizationId');
        const storedOrgName = localStorage.getItem('organizationName');
        const storedOrganizations = localStorage.getItem('organizations');

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          setIsAuthenticated(true);

          if (storedOrgId) {
            setActiveOrganization({
              id: storedOrgId,
              name: storedOrgName
            });
          }

          if (storedOrganizations) {
            setOrganizations(JSON.parse(storedOrganizations));
          }
        }
      } catch (err) {
        console.error('Failed to initialize auth:', err);
        // Clear invalid data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('activeOrganizationId');
        localStorage.removeItem('organizationName');
        localStorage.removeItem('organizations');
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  /**
   * Login - Store auth data from login response
   */
  const login = useCallback((data) => {
    try {
      const { token, user, activeOrganizationId, organizationName, organizations } = data;

      // Store in state
      setToken(token);
      setUser(user);
      setIsAuthenticated(true);
      setError(null);

      setActiveOrganization({
        id: activeOrganizationId,
        name: organizationName
      });

      if (organizations) {
        setOrganizations(organizations);
        localStorage.setItem('organizations', JSON.stringify(organizations));
      }

      // Store in localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('activeOrganizationId', activeOrganizationId);
      localStorage.setItem('organizationName', organizationName);

      return { success: true };
    } catch (err) {
      const errorMsg = 'Login failed: ' + err.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  }, []);

  /**
   * Switch Organization - Update token and organization context
   */
  const switchOrganization = useCallback((data) => {
    try {
      const { token: newToken, user: updatedUser } = data;
      const { activeOrganizationId, organizationName, organizationRole } = updatedUser;

      // Update state
      setToken(newToken);
      setUser(updatedUser);
      setActiveOrganization({
        id: activeOrganizationId,
        name: organizationName
      });
      setError(null);

      // Update localStorage
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      localStorage.setItem('activeOrganizationId', activeOrganizationId);
      localStorage.setItem('organizationName', organizationName);

      return { success: true };
    } catch (err) {
      const errorMsg = 'Failed to switch organization: ' + err.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  }, []);

  /**
   * Update Organizations - Refresh organizations list
   */
  const updateOrganizations = useCallback((orgs) => {
    try {
      setOrganizations(orgs);
      localStorage.setItem('organizations', JSON.stringify(orgs));
      setError(null);
    } catch (err) {
      console.error('Failed to update organizations:', err);
    }
  }, []);

  /**
   * Logout - Clear auth state and localStorage
   */
  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
    setActiveOrganization(null);
    setOrganizations([]);
    setError(null);

    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('activeOrganizationId');
    localStorage.removeItem('organizationName');
    localStorage.removeItem('organizations');
  }, []);

  /**
   * Get Authorization Header
   */
  const getAuthHeader = useCallback(() => {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [token]);

  /**
   * Clear Error
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = {
    // State
    user,
    token,
    activeOrganization,
    organizations,
    isAuthenticated,
    isLoading,
    error,

    // Methods
    login,
    switchOrganization,
    updateOrganizations,
    logout,
    getAuthHeader,
    clearError
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Hook to use AuthContext
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export default AuthContext;
