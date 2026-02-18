import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { organizationService } from '../services/organizationService';

/**
 * OrganizationSwitcher Component
 * Dropdown component for switching between organizations
 */
const OrganizationSwitcher = ({ onOrgChange }) => {
  const { activeOrganization, organizations, switchOrganization, token } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  /**
   * Handle organization switch
   */
  const handleSwitchOrganization = async (organizationId) => {
    // Prevent switching to same organization
    if (organizationId === activeOrganization?.id) {
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Call API to switch organization
      const response = await organizationService.switchOrganization(organizationId, token);

      if (!response.success) {
        throw new Error(response.error || 'Failed to switch organization');
      }

      // Update global auth context with new token and organization
      const result = switchOrganization(response.data);

      if (!result.success) {
        throw new Error(result.error || 'Failed to update context');
      }

      setIsOpen(false);

      // Notify parent component to reload dashboard data
      if (onOrgChange) {
        onOrgChange({
          organizationId,
          token: response.data.token
        });
      }
    } catch (err) {
      console.error('Organization switch failed:', err);
      setError(err.message || 'Failed to switch organization');
    } finally {
      // FIXED: Removed the stray single quote that was causing the syntax error
      setIsLoading(false);
    }
  };

  // If only one organization, don't show switcher
  if (!organizations || organizations.length <= 1) {
    return (
      <div className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-50 rounded-lg">
        <div className="w-8 h-8 mr-2 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
          {activeOrganization?.name?.[0]?.toUpperCase()}
        </div>
        <span className="truncate">{activeOrganization?.name || 'Organization'}</span>
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Dropdown Toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
      >
        {/* Avatar */}
        <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
          {activeOrganization?.name?.[0]?.toUpperCase()}
        </div>

        {/* Organization Name */}
        <span className="truncate max-w-xs hidden sm:inline">
          {activeOrganization?.name}
        </span>

        {/* Chevron Icon */}
        <svg
          className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Switch Organization</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mx-3 mt-3 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700 flex justify-between items-center">
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className="ml-1 font-semibold hover:text-red-900"
              >
                ✕
              </button>
            </div>
          )}

          {/* Organizations List */}
          <div className="py-2 max-h-64 overflow-y-auto">
            {organizations.map((org) => {
              const isActive = org.id === activeOrganization?.id;
              
              return (
                <button
                  key={org.id}
                  onClick={() => handleSwitchOrganization(org.id)}
                  disabled={isLoading || isActive}
                  className={`w-full px-4 py-3 text-left flex items-center gap-3 transition-colors duration-150 ${
                    isActive
                      ? 'bg-blue-50 border-l-2 border-blue-500'
                      : isLoading
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:bg-gray-50 cursor-pointer'
                  }`}
                >
                  {/* Organization Avatar */}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                      isActive
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {org.name?.[0]?.toUpperCase()}
                  </div>

                  {/* Organization Info */}
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-gray-900">{org.name}</div>
                    {org.role && (
                      <div className="text-xs text-gray-500 capitalize">{org.role}</div>
                    )}
                  </div>

                  {/* Checkmark for Active */}
                  {isActive && !isLoading && (
                    <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}

                  {/* Loading Spinner */}
                  {isLoading && !isActive && (
                    <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 rounded-b-lg">
            <p className="text-xs text-gray-600 text-center">
              {isLoading ? 'Switching organization...' : `You belong to ${organizations?.length || 0} organizations`}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationSwitcher;