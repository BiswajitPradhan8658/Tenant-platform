import React, { useState, useEffect } from 'react';
import "./UsersPage.css";
import {
  getOrganizationUsers,
  getUserStats,
  addUserToOrganization,
  removeUserFromOrganization,
  updateUserPreferences,
  changeUserRoleInOrganization,
  deleteUserAccount,
  recoverUserAccount,
  updateUserStatus,
  getUserOrganizations,
  getAvailableRegions,
  getAvailableLanguages
} from '../../services/api/userManagementService';

const UsersPage = () => {
  // State management
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({});
  const [userOrganizations, setUserOrganizations] = useState([]);
  const [regions, setRegions] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Filters and selections
  const [selectedOrg, setSelectedOrg] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('US');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [statusFilter, setStatusFilter] = useState('ACTIVE');

  // Modals
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);
  const [showRoleChangeModal, setShowRoleChangeModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Form inputs
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState('USER');
  const [recoveryToken, setRecoveryToken] = useState('');
  const [newRole, setNewRole] = useState('');

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  // Load data when organization changes
  useEffect(() => {
    if (selectedOrg) {
      loadOrganizationUsers();
      loadUserStats();
    }
  }, [selectedOrg, statusFilter]);

  const loadInitialData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Load user's organizations, regions, and languages
      const [orgsRes, regionsRes, langRes] = await Promise.all([
        getUserOrganizations(),
        getAvailableRegions(),
        getAvailableLanguages()
      ]);

      // Extract data from response objects (handle { success, data } structure)
      const orgsData = orgsRes?.data || orgsRes || [];
      const regionsData = regionsRes?.data || regionsRes || [];
      const langsData = langRes?.data || langRes || [];

      setUserOrganizations(Array.isArray(orgsData) ? orgsData : []);
      setRegions(Array.isArray(regionsData) ? regionsData : []);
      setLanguages(Array.isArray(langsData) ? langsData : []);

      // Set default organization
      const orgsList = Array.isArray(orgsData) ? orgsData : [];
      if (orgsList.length > 0) {
        const firstOrg = orgsList[0];
        // Handle both { organizationId } and { id } structures
        const orgId = firstOrg.organizationId || firstOrg.id;
        setSelectedOrg(orgId);
      }
    } catch (err) {
      console.error('Error loading initial data:', err);
      setError('Failed to load initial data: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const loadOrganizationUsers = async () => {
    if (!selectedOrg) return;
    setLoading(true);
    try {
      const response = await getOrganizationUsers(selectedOrg);
      
      // Extract users array from response (handle { success, data } structure)
      const usersData = response?.data || response || [];
      const usersArray = Array.isArray(usersData) ? usersData : [];
      
      // Filter by status
      const filtered = usersArray.filter(
        user => statusFilter === 'ALL' || user.status === statusFilter
      );
      setUsers(filtered);
    } catch (err) {
      console.error('Error loading organization users:', err);
      setError('Failed to load organization users: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const loadUserStats = async () => {
    if (!selectedOrg) return;
    try {
      const response = await getUserStats(selectedOrg);
      // Extract stats from response (handle { success, data } structure)
      const statsData = response?.data || response || {};
      setStats(statsData);
    } catch (err) {
      console.error('Error loading user statistics:', err.response?.data?.message || err.message);
      // Don't show error to user for stats, just log it
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!newUserEmail || !selectedOrg) {
      setError('Email and organization are required');
      return;
    }

    try {
      // In a real app, you'd use the user ID instead of email
      // This is a simplified version - in production, you'd need to look up the user first
      await addUserToOrganization(newUserEmail, selectedOrg, newUserRole);
      setSuccess('User added to organization successfully');
      setNewUserEmail('');
      setNewUserRole('USER');
      setShowAddUserModal(false);
      loadOrganizationUsers();
    } catch (err) {
      setError('Failed to add user: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleRemoveUser = async (userId) => {
    if (!window.confirm('Are you sure you want to remove this user from the organization?')) {
      return;
    }

    try {
      await removeUserFromOrganization(userId, selectedOrg);
      setSuccess('User removed from organization');
      loadOrganizationUsers();
    } catch (err) {
      setError('Failed to remove user: ' + err.message);
    }
  };

  const handleChangeRole = async (userId) => {
    if (!newRole) {
      setError('Please select a new role');
      return;
    }

    try {
      await changeUserRoleInOrganization(userId, selectedOrg, newRole);
      setSuccess('User role updated successfully');
      setShowRoleChangeModal(false);
      setSelectedUser(null);
      setNewRole('');
      loadOrganizationUsers();
    } catch (err) {
      setError('Failed to change user role: ' + err.message);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('This will soft-delete the user account. It can be recovered within 30 days.')) {
      return;
    }

    try {
      const response = await deleteUserAccount(userId);
      setSuccess('User account deleted. Recovery token: ' + response.recoveryToken);
      loadOrganizationUsers();
    } catch (err) {
      setError('Failed to delete user: ' + err.message);
    }
  };

  const handleRecoverUser = async () => {
    if (!selectedUser || !recoveryToken) {
      setError('User and recovery token are required');
      return;
    }

    try {
      await recoverUserAccount(selectedUser.id, recoveryToken);
      setSuccess('User account recovered successfully');
      setShowRecoveryModal(false);
      setRecoveryToken('');
      loadOrganizationUsers();
    } catch (err) {
      setError('Failed to recover user: ' + err.message);
    }
  };

  const handleChangeStatus = async (userId, newStatus) => {
    try {
      await updateUserStatus(userId, newStatus);
      setSuccess('User status updated successfully');
      loadOrganizationUsers();
    } catch (err) {
      setError('Failed to update user status: ' + err.message);
    }
  };

  const handleUpdatePreferences = async () => {
    try {
      await updateUserPreferences(selectedRegion, selectedLanguage);
      setSuccess('Preferences updated successfully');
    } catch (err) {
      setError('Failed to update preferences: ' + err.message);
    }
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'ACTIVE':
        return 'badge-success';
      case 'INACTIVE':
        return 'badge-warning';
      case 'SUSPENDED':
        return 'badge-danger';
      case 'DELETED':
        return 'badge-secondary';
      default:
        return 'badge-info';
    }
  };

  if (loading && users.length === 0) {
    return <div className="users-page loading">Loading user management...</div>;
  }

  return (
    <div className="users-page">
      <div className="page-header">
        <h1>User Management</h1>
        <p>Manage users, roles, and organization memberships</p>
      </div>

      {/* Alert Messages */}
      {error && (
        <div className="alert alert-danger">
          <span>{error}</span>
          <button onClick={() => setError(null)}>×</button>
        </div>
      )}
      {success && (
        <div className="alert alert-success">
          <span>{success}</span>
          <button onClick={() => setSuccess(null)}>×</button>
        </div>
      )}

      {/* Preferences Section */}
      <div className="preferences-section">
        <h2>Your Preferences</h2>
        <div className="preferences-grid">
          <div className="preference-group">
            <label>Region</label>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
            >
              {regions.map((region) => (
                <option key={region.code} value={region.code}>
                  {region.name}
                </option>
              ))}
            </select>
          </div>
          <div className="preference-group">
            <label>Language</label>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>
          <div className="preference-group">
            <button
              className="btn btn-primary"
              onClick={handleUpdatePreferences}
            >
              Save Preferences
            </button>
          </div>
        </div>
      </div>

      {/* Organization and Filter Section */}
      <div className="controls-section">
        <div className="organization-selector">
          <label>Select Organization:</label>
          <select
            value={selectedOrg}
            onChange={(e) => setSelectedOrg(e.target.value)}
          >
            <option value="">-- Select Organization --</option>
            {userOrganizations.map((org) => (
              <option key={org.organizationId} value={org.organizationId}>
                {org.organization.name} ({org.role})
              </option>
            ))}
          </select>
        </div>

        <div className="status-filter">
          <label>Filter by Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Users</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="DELETED">Deleted (Recoverable)</option>
          </select>
        </div>

        {selectedOrg && (
          <button
            className="btn btn-success"
            onClick={() => setShowAddUserModal(true)}
          >
            + Add User
          </button>
        )}
      </div>

      {/* Statistics Section */}
      {selectedOrg && stats.total !== undefined && (
        <div className="stats-section">
          <div className="stat-card">
            <h3>{stats.total}</h3>
            <p>Total Users</p>
          </div>
          {Object.entries(stats.byStatus || {}).map(([status, count]) => (
            <div key={status} className="stat-card">
              <h3>{count}</h3>
              <p>{status}</p>
            </div>
          ))}
        </div>
      )}

      {/* Users Table */}
      {selectedOrg && users.length > 0 ? (
        <div className="users-table-section">
          <h2>Organization Users</h2>
          <table className="users-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Name</th>
                <th>Role</th>
                <th>Status</th>
                <th>Organizations</th>
                <th>Region</th>
                <th>Language</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.email}</td>
                  <td>{user.firstName} {user.lastName}</td>
                  <td>{user.orgRole || user.role}</td>
                  <td>
                    <span className={`badge ${getStatusBadgeColor(user.status)}`}>
                      {user.status}
                    </span>
                  </td>
                  <td>{user.userOrganizations?.length || 1}</td>
                  <td>{user.region}</td>
                  <td>{user.language}</td>
                  <td className="actions-column">
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => {
                        setSelectedUser(user);
                        setNewRole(user.orgRole || user.role);
                        setShowRoleChangeModal(true);
                      }}
                      title="Change Role"
                    >
                      Edit Role
                    </button>
                    <select
                      className="btn btn-sm btn-secondary status-select"
                      value={user.status}
                      onChange={(e) => handleChangeStatus(user.id, e.target.value)}
                      title="Change Status"
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                      <option value="SUSPENDED">Suspended</option>
                    </select>
                    {user.status !== 'DELETED' && (
                      <button
                        className="btn btn-sm btn-warning"
                        onClick={() => handleDeleteUser(user.id)}
                        title="Delete User"
                      >
                        Delete
                      </button>
                    )}
                    {user.status === 'DELETED' && (
                      <button
                        className="btn btn-sm btn-info"
                        onClick={() => {
                          setSelectedUser(user);
                          setShowRecoveryModal(true);
                        }}
                        title="Recover Deleted User"
                      >
                        Recover
                      </button>
                    )}
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleRemoveUser(user.id)}
                      title="Remove from Organization"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : selectedOrg ? (
        <div className="no-users-message">
          <p>No users found in this organization matching the selected filter.</p>
        </div>
      ) : (
        <div className="no-organization-message">
          <p>Please select an organization to view users.</p>
        </div>
      )}

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="modal-overlay" onClick={() => setShowAddUserModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add User to Organization</h2>
              <button
                className="close-btn"
                onClick={() => setShowAddUserModal(false)}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleAddUser}>
              <div className="form-group">
                <label>User Email:</label>
                <input
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="user@example.com"
                  required
                />
              </div>
              <div className="form-group">
                <label>Role:</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value)}
                >
                  <option value="USER">User</option>
                  <option value="STAFF">Staff</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn btn-success">
                  Add User
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowAddUserModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Role Change Modal */}
      {showRoleChangeModal && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowRoleChangeModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Change User Role</h2>
              <button
                className="close-btn"
                onClick={() => setShowRoleChangeModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <p>
                <strong>{selectedUser.email}</strong> - {selectedUser.firstName} {selectedUser.lastName}
              </p>
              <div className="form-group">
                <label>New Role:</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                >
                  <option value="">-- Select Role --</option>
                  <option value="USER">User</option>
                  <option value="STAFF">Staff</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="btn btn-success"
                onClick={() => handleChangeRole(selectedUser.id)}
              >
                Update Role
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => setShowRoleChangeModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Recovery Modal */}
      {showRecoveryModal && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowRecoveryModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Recover User Account</h2>
              <button
                className="close-btn"
                onClick={() => setShowRecoveryModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <p>
                Recovering: <strong>{selectedUser.email}</strong>
              </p>
              <p className="text-danger">
                This user was deleted on {new Date(selectedUser.deletedAt).toLocaleDateString()}
              </p>
              <div className="form-group">
                <label>Recovery Token:</label>
                <input
                  type="text"
                  value={recoveryToken}
                  onChange={(e) => setRecoveryToken(e.target.value)}
                  placeholder="Paste recovery token here"
                />
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="btn btn-success"
                onClick={handleRecoverUser}
              >
                Recover Account
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => setShowRecoveryModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersPage;
