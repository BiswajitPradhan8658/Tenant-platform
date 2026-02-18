import { useDispatch, useSelector } from 'react-redux';

export const useAuth = () => {
  return useSelector((state) => state.auth);
};

export const useOrganization = () => {
  return useSelector((state) => state.organization);
};

export const useUsers = () => {
  return useSelector((state) => state.users);
};

export const useSubscription = () => {
  return useSelector((state) => state.subscription);
};

export const useFeatureFlags = () => {
  return useSelector((state) => state.featureFlags);
};

export const useReferrals = () => {
  return useSelector((state) => state.referrals);
};

export const useOnboarding = () => {
  return useSelector((state) => state.onboarding);
};

export const usePartners = () => {
  return useSelector((state) => state.partners);
};

export const useAppDispatch = () => {
  return useDispatch();
};
