import { ROLE_HIERARCHY, ROLES } from '../utils/constants';

export const canManageUsers = (userRole) => {
  const hierarchy = ROLE_HIERARCHY[userRole] || 0;
  return hierarchy >= ROLE_HIERARCHY[ROLES.STAFF];
};

export const canAccessAdminPanel = (userRole) => {
  const hierarchy = ROLE_HIERARCHY[userRole] || 0;
  return hierarchy >= ROLE_HIERARCHY[ROLES.ADMIN];
};

export const canAccessGTMAnalytics = (userRole) => {
  return userRole === ROLES.SUPER_ADMIN;
};

export const canManageFeatureFlags = (userRole) => {
  return userRole === ROLES.SUPER_ADMIN || userRole === ROLES.ADMIN;
};

export const canManagePartners = (userRole) => {
  return userRole === ROLES.SUPER_ADMIN;
};
