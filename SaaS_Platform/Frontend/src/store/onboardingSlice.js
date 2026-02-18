import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  status: null,
  loading: false,
  error: null,
};

const onboardingSlice = createSlice({
  name: 'onboarding',
  initialState,
  reducers: {
    setOnboardingStatus: (state, action) => {
      state.status = action.payload;
      state.error = null;
    },
    updateOnboardingStep: (state, action) => {
      if (state.status) {
        state.status.currentStep = action.payload;
      }
    },
    clearOnboarding: (state) => {
      state.status = null;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const {
  setOnboardingStatus,
  updateOnboardingStep,
  clearOnboarding,
  setLoading,
  setError,
} = onboardingSlice.actions;
export default onboardingSlice.reducer;
