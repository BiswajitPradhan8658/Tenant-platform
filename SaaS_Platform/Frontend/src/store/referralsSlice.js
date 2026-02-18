import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  referrals: [],
  statistics: null,
  loading: false,
  error: null,
};

const referralsSlice = createSlice({
  name: 'referrals',
  initialState,
  reducers: {
    setReferrals: (state, action) => {
      state.referrals = action.payload;
      state.error = null;
    },
    setStatistics: (state, action) => {
      state.statistics = action.payload;
    },
    addReferral: (state, action) => {
      state.referrals.push(action.payload);
    },
    updateReferral: (state, action) => {
      const index = state.referrals.findIndex((r) => r.id === action.payload.id);
      if (index !== -1) {
        state.referrals[index] = action.payload;
      }
    },
    clearReferrals: (state) => {
      state.referrals = [];
      state.statistics = null;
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
  setReferrals,
  setStatistics,
  addReferral,
  updateReferral,
  clearReferrals,
  setLoading,
  setError,
} = referralsSlice.actions;
export default referralsSlice.reducer;
