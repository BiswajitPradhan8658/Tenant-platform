import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  organization: null,
  settings: null,
  loading: false,
  error: null,
};

const organizationSlice = createSlice({
  name: 'organization',
  initialState,
  reducers: {
    setOrganization: (state, action) => {
      state.organization = action.payload;
      state.error = null;
    },
    setSettings: (state, action) => {
      state.settings = action.payload;
    },
    updateOrganization: (state, action) => {
      state.organization = { ...state.organization, ...action.payload };
    },
    clearOrganization: (state) => {
      state.organization = null;
      state.settings = null;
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
  setOrganization,
  setSettings,
  updateOrganization,
  clearOrganization,
  setLoading,
  setError,
} = organizationSlice.actions;
export default organizationSlice.reducer;
