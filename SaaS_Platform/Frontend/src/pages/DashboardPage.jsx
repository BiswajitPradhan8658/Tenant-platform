import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { organizationService } from '../services/organizationService';

/**
 * Example Dashboard Component with Data Refresh on Organization Switch
 * 
 * Features:
 * - Displays organization data
 * - Refreshes data when organization switches
 * - Loading states
 * - Error handling
 * - Shows members and settings
 */
const DashboardPage = () => {
  const { activeOrganization, token } = useAuth();
  
  // Dashboard data state
  const [dashboardData, setDashboardData] = useState({
    members: [],
    settings: null
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Fetch dashboard data for current organization
   */
  const loadDashboardData = async () => {
    if (!activeOrganization?.id || !token) return;

    setIsLoading(true);
    setError(null);

    try {
      // Fetch members and settings in parallel
      const [membersRes, settingsRes] = await Promise.all([
        organizationService.getOrganizationMembers(activeOrganization.id, token),
        organizationService.getOrganizationSettings(activeOrganization.id, token)
      ]);

      if (!membersRes.success) {
        throw new Error(membersRes.error || 'Failed to fetch members');
      }

      if (!settingsRes.success) {
        throw new Error(settingsRes.error || 'Failed to fetch settings');
      }

      setDashboardData({
        members: membersRes.data || [],
        settings: settingsRes.data || {}
      });
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Load data on mount and when organization changes
   */
  useEffect(() => {
    loadDashboardData();
  }, [activeOrganization?.id, token]);

  /**
   * Listen for organization change events
   */
  useEffect(() => {
    const handleOrgChanged = (event) => {
      console.log('Organization changed event:', event.detail);
      // Data will be refreshed automatically via useEffect above
      // This event listener is optional but useful for notifications
    };

    window.addEventListener('organizationChanged', handleOrgChanged);
    return () => window.removeEventListener('organizationChanged', handleOrgChanged);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-3xl font-bold text-gray-900">Organization Dashboard</h1>
        <p className="text-gray-600 mt-2">Manage {activeOrganization?.name}</p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 border border-red-200">
          <p className="text-sm text-red-700">{error}</p>
          <button
            onClick={() => setError(null)}
            className="text-xs text-red-600 font-semibold mt-2 hover:text-red-800"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="rounded-lg bg-blue-50 p-6 text-center">
          <div className="flex justify-center mb-3">
            <svg className="animate-spin h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
          <p className="text-blue-700 font-medium">Loading dashboard data...</p>
        </div>
      )}

      {/* Content */}
      {!isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Members Section */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Organization Members</h2>
            
            {dashboardData.members && dashboardData.members.length > 0 ? (
              <div className="space-y-3">
                {dashboardData.members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                        {member.email?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{member.email}</p>
                        <p className="text-sm text-gray-500 capitalize">{member.role}</p>
                      </div>
                    </div>
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full font-semibold">
                      {member.role}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 text-center py-4">No members found</p>
            )}

            <button
              onClick={loadDashboardData}
              className="mt-4 w-full px-4 py-2 bg-blue-50 text-blue-700 font-medium rounded-lg hover:bg-blue-100 transition-colors"
            >
              Refresh Members
            </button>
          </div>

          {/* Settings Section */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Organization Settings</h2>
            
            {dashboardData.settings ? (
              <div className="space-y-4">
                {/* Organization Name */}
                <div>
                  <p className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Organization Name</p>
                  <p className="text-lg font-bold text-gray-900 mt-1">{dashboardData.settings.name || activeOrganization?.name}</p>
                </div>

                {/* Created At */}
                {dashboardData.settings.createdAt && (
                  <div>
                    <p className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Created</p>
                    <p className="text-lg font-bold text-gray-900 mt-1">
                      {new Date(dashboardData.settings.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                )}

                {/* Plan */}
                {dashboardData.settings.plan && (
                  <div>
                    <p className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Plan</p>
                    <p className="text-lg font-bold text-gray-900 mt-1 capitalize">{dashboardData.settings.plan}</p>
                  </div>
                )}

                {/* Members Count */}
                {dashboardData.members && (
                  <div>
                    <p className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Total Members</p>
                    <p className="text-lg font-bold text-gray-900 mt-1">{dashboardData.members.length}</p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-600 text-center py-4">No settings available</p>
            )}

            <button
              onClick={loadDashboardData}
              className="mt-4 w-full px-4 py-2 bg-blue-50 text-blue-700 font-medium rounded-lg hover:bg-blue-100 transition-colors"
            >
              Refresh Settings
            </button>
          </div>
        </div>
      )}

      {/* Refresh Button */}
      <div className="flex justify-center">
        <button
          onClick={loadDashboardData}
          disabled={isLoading}
          className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh All Data
        </button>
      </div>
    </div>
  );
};

export default DashboardPage;
