import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import OrganizationSwitcher from '../components/OrganizationSwitcher';
import { organizationService } from '../services/organizationService';

/**
 * Example Dashboard Layout with Organization Switcher
 * 
 * Features:
 * - Shows current organization
 * - Organization switcher in navbar
 * - Refreshes data when organization changes
 * - Loading and error states
 */
const DashboardLayout = ({ children }) => {
  const { user, activeOrganization, organizations, token, isLoading: authLoading } = useAuth();
  const [isLoadingOrgs, setIsLoadingOrgs] = useState(false);
  const [orgError, setOrgError] = useState(null);

  // Fetch organizations on mount
  useEffect(() => {
    const fetchOrganizations = async () => {
      if (!token) return;

      setIsLoadingOrgs(true);
      setOrgError(null);

      try {
        const response = await organizationService.getMyOrganizations(token);
        if (!response.success) {
          setOrgError(response.error);
          console.error('Failed to fetch organizations:', response.error);
        }
      } catch (error) {
        setOrgError('Failed to fetch organizations');
        console.error('Error:', error);
      } finally {
        setIsLoadingOrgs(false);
      }
    };

    fetchOrganizations();
  }, [token]);

  /**
   * Handle organization change
   * This callback is triggered when user switches organization
   */
  const handleOrganizationChange = useCallback(({ organizationId, token: newToken }) => {
    console.log('Organization changed to:', organizationId);
    // Trigger data refresh for the new organization
    // This will be handled by components that listen to org change
    window.dispatchEvent(
      new CustomEvent('organizationChanged', {
        detail: { organizationId, token: newToken }
      })
    );
  }, []);

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo / Brand */}
            <div className="flex items-center">
              <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Dashboard
              </div>
            </div>

            {/* Center Content */}
            <div className="flex items-center gap-4">
              {/* Organization Switcher */}
              <div>
                <OrganizationSwitcher onOrgChange={handleOrganizationChange} />
              </div>
            </div>

            {/* Right Side - User Menu */}
            <div className="flex items-center gap-4">
              {/* User Name */}
              {user && (
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{user.email}</p>
                  <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                </div>
              )}

              {/* User Avatar */}
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                {user?.email?.[0]?.toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Alert Messages */}
      {orgError && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div className="rounded-lg bg-red-50 p-4 border border-red-200">
            <p className="text-sm text-red-700">{orgError}</p>
            <button
              onClick={() => setOrgError(null)}
              className="text-xs text-red-600 font-semibold mt-2 hover:text-red-800"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Organization Info Bar */}
      <div className="bg-blue-50 border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-sm font-bold">
              {activeOrganization?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium text-blue-900">{activeOrganization?.name}</p>
              <p className="text-xs text-blue-700">
                {organizations?.length === 1 ? 'Single organization' : `${organizations?.length} organizations total`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
