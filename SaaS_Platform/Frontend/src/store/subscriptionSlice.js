import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  subscription: null,
  loading: false,
  error: null,
};

const subscriptionSlice = createSlice({
  name: 'subscription',
  initialState,
  reducers: {
    setSubscription: (state, action) => {
      state.subscription = action.payload;
      state.error = null;
    },
    updateSubscription: (state, action) => {
      state.subscription = { ...state.subscription, ...action.payload };
    },
    clearSubscription: (state) => {
      state.subscription = null;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { setSubscription, updateSubscription, clearSubscription, setLoading, setError } =
  subscriptionSlice.actions;
export default subscriptionSlice.reducer;
