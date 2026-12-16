
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import authService from './authService';

const storedAdmin = localStorage.getItem('jermar_admin');

const initialState = {
  admin: storedAdmin ? JSON.parse(storedAdmin) : null,
  token: localStorage.getItem('jermar_admin_token') || null,
  isAuthenticated: Boolean(localStorage.getItem('jermar_admin_token')),
  isLoading: false,
  isError: false,
  message: '',
};

export const login = createAsyncThunk(
  'auth/login',
  async (credentials, thunkAPI) => {
    try {
      return await authService.login(credentials);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || 'Unable to log in.'
      );
    }
  }
);

export const fetchAdminProfile = createAsyncThunk(
  'auth/profile',
  async (_, thunkAPI) => {
    try {
      return await authService.getProfile();
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || 'Unable to load admin profile.'
      );
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.admin = null;
      state.token = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.isError = false;
      state.message = '';

      authService.logout();
    },

    clearAuthError: (state) => {
      state.isError = false;
      state.message = '';
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = '';
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.admin = action.payload.admin;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(fetchAdminProfile.fulfilled, (state, action) => {
        state.admin = action.payload.admin;
        state.isAuthenticated = true;
      })
      .addCase(fetchAdminProfile.rejected, (state) => {
        state.admin = null;
        state.token = null;
        state.isAuthenticated = false;
        authService.logout();
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;

export default authSlice.reducer;
