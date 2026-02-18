import { useState, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { organizationService } from '../services/organizationService';

/**
 * useOrganizationSwitch Hook
 * Handles organization switching logic with loading and error states
 * 
 * Returns:
 * - isLoading: Loading state
 * - error: Error message if any
 * - switchOrganization: Function to switch organization
 * - clearError: Function to clear error
 */
export const useOrganizationSwitch = () => {
  const { activeOrganization, switchOrganization: updateContext, token } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const switchOrganization = useCallback(
    async (organizationId) => {
      if (!token) {
        setError('Not authenticated');
        return { success: false };
      }

      if (organizationId === activeOrganization?.id) {
        return { success: true, message: 'Already in this organization' };
      }

      setIsLoading(true);
      setError(null);

      try {
        // Call API
        const response = await organizationService.switchOrganization(organizationId, token);

        if (!response.success) {
          const errorMsg = response.error || 'Failed to switch organization';
          setError(errorMsg);
          return { success: false, error: errorMsg };
        }

        // Update context
        const result = updateContext(response.data);

        if (!result.success) {
          const errorMsg = result.error || 'Failed to update context';
          setError(errorMsg);
          return { success: false, error: errorMsg };
        }

        setError(null);
        return { success: true, data: response.data };
      } catch (err) {
        const errorMsg = err.message || 'An unexpected error occurred';
        setError(errorMsg);
        console.error('Organization switch error:', err);
        return { success: false, error: errorMsg };
      } finally {
        setIsLoading(false);
      }
    },
    [token, activeOrganization?.id, updateContext]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    isLoading,
    error,
    switchOrganization,
    clearError
  };
};

export default useOrganizationSwitch;
