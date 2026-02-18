import apiClient from './apiClient';

// Get current onboarding status
export const getCurrentOnboardingStatus = async () => {
  const response = await apiClient.get('/onboarding/status');
  return response.data;
};

// Move to next step
export const moveToNextStep = async () => {
  const response = await apiClient.post('/onboarding/next-step');
  return response.data;
};

// Set onboarding step (admin only)
export const setOnboardingStep = async (step) => {
  const response = await apiClient.post('/onboarding/set-step', {
    step,
  });
  return response.data;
};
