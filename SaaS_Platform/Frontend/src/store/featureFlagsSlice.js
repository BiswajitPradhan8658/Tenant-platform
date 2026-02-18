import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  flags: [],
  loading: false,
  error: null,
};

const featureFlagsSlice = createSlice({
  name: 'featureFlags',
  initialState,
  reducers: {
    setFlags: (state, action) => {
      state.flags = action.payload;
      state.error = null;
    },
    addFlag: (state, action) => {
      state.flags.push(action.payload);
    },
    updateFlag: (state, action) => {
      const index = state.flags.findIndex((f) => f.name === action.payload.name);
      if (index !== -1) {
        state.flags[index] = action.payload;
      }
    },
    removeFlag: (state, action) => {
      state.flags = state.flags.filter((f) => f.name !== action.payload);
    },
    clearFlags: (state) => {
      state.flags = [];
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { setFlags, addFlag, updateFlag, removeFlag, clearFlags, setLoading, setError } =
  featureFlagsSlice.actions;
export default featureFlagsSlice.reducer;
