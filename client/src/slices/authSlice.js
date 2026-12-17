import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../services/axiosInstance.js";

const storedToken = localStorage.getItem("lms_token");
const getErrorMessage = (error) => error.response?.data?.message || error.message || "Something went wrong";

export const registerUser = createAsyncThunk("auth/register", async (payload, { rejectWithValue }) => {
  try { return (await axiosInstance.post("/auth/register", payload)).data.data; }
  catch (error) { return rejectWithValue(getErrorMessage(error)); }
});
export const verifyEmailOtp = createAsyncThunk(
  "auth/verifyEmail",
  async (payload, { rejectWithValue }) => {
    try {
      return (await axiosInstance.post("/auth/verify-email", payload)).data.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);
export const loginUser = createAsyncThunk("auth/login", async (payload, { rejectWithValue }) => {
  try { return (await axiosInstance.post("/auth/login", payload)).data.data; }
  catch (error) { return rejectWithValue(getErrorMessage(error)); }
});
export const fetchCurrentUser = createAsyncThunk("auth/me", async (_, { rejectWithValue }) => {
  try { return (await axiosInstance.get("/auth/me")).data.data.user; }
  catch (error) { return rejectWithValue(getErrorMessage(error)); }
});

const authSlice = createSlice({
  name: "auth",
  // A stored token is verified by ProtectedRoute. Public auth forms must not
  // inherit a loading state from a stale browser token.
  initialState: {
  user: null,
  token: storedToken,
  loading: false,
  error: null,
  pendingVerificationEmail: null,
},
  reducers: {
    setSession(state, action) {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.loading = false;
      state.error = null;
      localStorage.setItem("lms_token", action.payload.token);
    },
    logout(state) { state.user = null; state.token = null; state.loading = false; state.error = null; localStorage.removeItem("lms_token"); },
    clearAuthError(state) { state.error = null; },
  },
  extraReducers: (builder) => {
    const fulfilledAuth = (state, action) => {
      state.loading = false; state.error = null; state.user = action.payload.user; state.token = action.payload.token;
      localStorage.setItem("lms_token", action.payload.token);
    };
    builder
      .addCase(registerUser.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(registerUser.fulfilled, (state, action) => {
       state.loading = false;
       state.error = null;
       state.pendingVerificationEmail = action.payload.email;
        })
      .addCase(registerUser.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(verifyEmailOtp.pending, (state) => {
  state.loading = true;
  state.error = null;
})
      .addCase(verifyEmailOtp.fulfilled, (state, action) => {
       fulfilledAuth(state, action);
       state.pendingVerificationEmail = null;
      })
     .addCase(verifyEmailOtp.rejected, (state, action) => {
     state.loading = false;
     state.error = action.payload;
      })
      .addCase(loginUser.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(loginUser.fulfilled, fulfilledAuth)
      .addCase(loginUser.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => { state.loading = false; state.user = action.payload; })
      .addCase(fetchCurrentUser.rejected, (state) => { state.loading = false; state.user = null; state.token = null; localStorage.removeItem("lms_token"); });
  },
});

export const { setSession, logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
