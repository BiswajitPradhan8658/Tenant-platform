import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  partners: [],
  loading: false,
  error: null,
};

const partnersSlice = createSlice({
  name: 'partners',
  initialState,
  reducers: {
    setPartners: (state, action) => {
      state.partners = action.payload;
      state.error = null;
    },
    addPartner: (state, action) => {
      state.partners.push(action.payload);
    },
    removePartner: (state, action) => {
      state.partners = state.partners.filter((p) => p.id !== action.payload);
    },
    clearPartners: (state) => {
      state.partners = [];
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { setPartners, addPartner, removePartner, clearPartners, setLoading, setError } =
  partnersSlice.actions;
export default partnersSlice.reducer;
