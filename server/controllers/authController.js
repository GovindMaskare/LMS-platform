import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  authenticateUser,
  publicUser,
  registerUser,
  requestPasswordReset,
  resetPassword,
  signToken,
  verifyEmailOtp,
} from "../services/authService.js";
const sendAuthResponse = (res, statusCode, message, user) => new ApiResponse(res, statusCode, message, {
  user: publicUser(user),
  token: signToken(user._id),
});

export const register = asyncHandler(async (req, res) => {
  await registerUser(req.body);

  return new ApiResponse(
    res,
    201,
    "OTP sent to your email. Please verify your account.",
    { email: req.body.email }
  );
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const user = await verifyEmailOtp(req.body);

  return sendAuthResponse(
    res,
    200,
    "Email verified successfully",
    user
  );
});
export const login = asyncHandler(async (req, res) => {
  const user = await authenticateUser(req.body);
  return sendAuthResponse(res, 200, "Login successful", user);
});

export const logout = (req, res) => new ApiResponse(res, 200, "Logout successful", {});

export const getMe = asyncHandler(async (req, res) => new ApiResponse(res, 200, "User profile retrieved", { user: publicUser(req.user) }));

export const forgotPassword = asyncHandler(async (req, res) => {
  await requestPasswordReset(req.body.email);
  return new ApiResponse(res, 200, "If an account exists for that email, a reset link has been sent", {});
});

export const resetPasswordWithToken = asyncHandler(async (req, res) => {
  const user = await resetPassword({ token: req.params.token, password: req.body.password });
  return sendAuthResponse(res, 200, "Password reset successful", user);
});
