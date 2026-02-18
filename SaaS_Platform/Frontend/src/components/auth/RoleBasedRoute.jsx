import { Navigate } from 'react-router-dom';
import { useAuth } from '../../store/hooks';
import { ROLE_HIERARCHY } from '../../utils/constants';

export const RoleBasedRoute = ({ children, requiredRole }) => {
  const auth = useAuth();

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const userHierarchy = ROLE_HIERARCHY[auth.user?.role] || 0;
  const requiredHierarchy = ROLE_HIERARCHY[requiredRole] || 0;

  if (userHierarchy < requiredHierarchy) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default RoleBasedRoute;
