import { createSlice } from "@reduxjs/toolkit";
import { getAuthToken, clearAllTokens } from "../services/api/tokenManager";
import {
  getStoredUser,
  setStoredUser,
  removeStoredUser,
} from "../services/api/authStorage";

const initialState = {
  user: getStoredUser(),
  isAuthenticated: !!getAuthToken(),
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.error = null;
      setStoredUser(action.payload);
    },
    clearUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      clearAllTokens();
      removeStoredUser();
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const { setUser, clearUser, setLoading, setError, clearError } =
  authSlice.actions;
export default authSlice.reducer;
