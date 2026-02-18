import './Sidebar.css';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../store/hooks';
import {
  canManageUsers,
  canAccessAdminPanel,
  canAccessGTMAnalytics,
  canManageFeatureFlags,
} from '../../utils/roleHierarchy';

export const Sidebar = () => {
  const auth = useAuth();
  const location = useLocation();

  if (!auth.isAuthenticated) {
    return null;
  }

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="sidebar">
      <div className="sidebar-menu">
        <Link
          to="/dashboard"
          className={`sidebar-item ${isActive('/dashboard') ? 'active' : ''}`}
        >
          Dashboard
        </Link>

        <Link
          to="/organization"
          className={`sidebar-item ${isActive('/organization') ? 'active' : ''}`}
        >
          Organization
        </Link>

        {canManageUsers(auth.user?.role) && (
          <Link
            to="/users"
            className={`sidebar-item ${isActive('/users') ? 'active' : ''}`}
          >
            Users
          </Link>
        )}

        <Link
          to="/subscription"
          className={`sidebar-item ${isActive('/subscription') ? 'active' : ''}`}
        >
          Subscription
        </Link>

        <Link
          to="/referrals"
          className={`sidebar-item ${isActive('/referrals') ? 'active' : ''}`}
        >
          Referrals
        </Link>

        {canManageFeatureFlags(auth.user?.role) && (
          <Link
            to="/features"
            className={`sidebar-item ${isActive('/features') ? 'active' : ''}`}
          >
            Feature Flags
          </Link>
        )}

        {canAccessAdminPanel(auth.user?.role) && (
          <Link
            to="/trust-security"
            className={`sidebar-item ${isActive('/trust-security') ? 'active' : ''}`}
          >
            Trust & Security
          </Link>
        )}

        {canAccessAdminPanel(auth.user?.role) && (
          <Link
            to="/audit-logs"
            className={`sidebar-item ${isActive('/audit-logs') ? 'active' : ''}`}
          >
            Audit Logs
          </Link>
        )}

        {canAccessGTMAnalytics(auth.user?.role) && (
          <Link
            to="/gtm-analytics"
            className={`sidebar-item ${isActive('/gtm-analytics') ? 'active' : ''}`}
          >
            GTM Analytics
          </Link>
        )}

        {canAccessGTMAnalytics(auth.user?.role) && (
          <Link
            to="/partners"
            className={`sidebar-item ${isActive('/partners') ? 'active' : ''}`}
          >
            Partners
          </Link>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
