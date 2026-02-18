import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  users: [],
  loading: false,
  error: null,
  total: 0,
};

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    setUsers: (state, action) => {
      state.users = action.payload.data || [];
      state.total = action.payload.total || 0;
      state.error = null;
    },
    updateUserRole: (state, action) => {
      const user = state.users.find((u) => u.id === action.payload.userId);
      if (user) {
        user.role = action.payload.newRole;
      }
    },
    clearUsers: (state) => {
      state.users = [];
      state.total = 0;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { setUsers, updateUserRole, clearUsers, setLoading, setError } =
  usersSlice.actions;
export default usersSlice.reducer;
