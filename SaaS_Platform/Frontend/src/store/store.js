import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import organizationReducer from './organizationSlice';
import usersReducer from './usersSlice';
import subscriptionReducer from './subscriptionSlice';
import featureFlagsReducer from './featureFlagsSlice';
import referralsReducer from './referralsSlice';
import onboardingReducer from './onboardingSlice';
import partnersReducer from './partnersSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    organization: organizationReducer,
    users: usersReducer,
    subscription: subscriptionReducer,
    featureFlags: featureFlagsReducer,
    referrals: referralsReducer,
    onboarding: onboardingReducer,
    partners: partnersReducer,
  },
});

export default store;
