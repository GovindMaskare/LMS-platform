import crypto from "crypto";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import ApiError from "../utils/ApiError.js";
import User from "../models/User.js";

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET) throw new ApiError(500, "JWT_SECRET is not configured");
  return process.env.JWT_SECRET;
};

export const signToken = (userId) => jwt.sign({ id: userId }, getJwtSecret(), {
  expiresIn: process.env.JWT_EXPIRES_IN || "7d",
});

export const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  bio: user.bio,
});

const createEmailTransporter = () => {
  const smtpHost = process.env.SMTP_HOST || process.env.EMAIL_HOST;
  const smtpPort = process.env.SMTP_PORT || process.env.EMAIL_PORT;
  const smtpUser = process.env.SMTP_USER || process.env.EMAIL_USER;
  const smtpPass = process.env.SMTP_PASS || process.env.EMAIL_PASSWORD;

  if (!smtpHost || !smtpUser || !smtpPass) {
    throw new ApiError(500, "Email SMTP is not configured");
  }

  return {
    transporter: nodemailer.createTransport({
      host: smtpHost,
      port: Number(smtpPort) || 587,
      secure: process.env.SMTP_SECURE === "true",
      auth: { user: smtpUser, pass: smtpPass },
    }),
    smtpUser,
  };
};

export const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists");
  }

  // Public signup always creates a Student account.
  const otp = crypto.randomInt(100000, 1000000).toString();

  const { transporter, smtpUser } = createEmailTransporter();

  const user = await User.create({
    name,
    email,
    password,
    role: "student",
    isEmailVerified: false,
    emailOtp: crypto.createHash("sha256").update(otp).digest("hex"),
    emailOtpExpires: new Date(Date.now() + 10 * 60 * 1000),
  });

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || smtpUser,
      to: email,
      subject: "Verify your LMS account",
      text: `Your LMS verification OTP is ${otp}. It expires in 10 minutes.`,
    });
  } catch (error) {
    await User.deleteOne({ _id: user._id });
    throw new ApiError(500, "Unable to send verification email. Please try again.");
  }

  return user;
};

export const authenticateUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
  throw new ApiError(401, "Invalid email or password");
}

if (!user.isEmailVerified) {
  throw new ApiError(403, "Please verify your email before login");
}
  return user;
};

export const verifyEmailOtp = async ({ email, otp }) => {
  const hashedOtp = crypto
    .createHash("sha256")
    .update(otp)
    .digest("hex");

  const user = await User.findOne({
    email,
    emailOtp: hashedOtp,
    emailOtpExpires: { $gt: new Date() },
    isEmailVerified: false,
  }).select("+emailOtp +emailOtpExpires");

  if (!user) {
    throw new ApiError(400, "Invalid or expired OTP");
  }

  user.isEmailVerified = true;
  user.emailOtp = undefined;
  user.emailOtpExpires = undefined;

  await user.save();

  return user;
};

export const requestPasswordReset = async (email) => {
  const user = await User.findOne({ email }).select("+resetPasswordToken +resetPasswordExpires");
  // Do not reveal whether the address is registered.
  if (!user) return null;

  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });
  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
  const resetUrl = `${clientUrl}/reset-password/${resetToken}`;

  const smtpHost = process.env.SMTP_HOST || process.env.EMAIL_HOST;
  const smtpPort = process.env.SMTP_PORT || process.env.EMAIL_PORT;
  const smtpUser = process.env.SMTP_USER || process.env.EMAIL_USER;
  const smtpPass = process.env.SMTP_PASS || process.env.EMAIL_PASSWORD;
  if (!smtpHost || !smtpUser || !smtpPass) {
    if (process.env.NODE_ENV === "development") console.info(`Password reset URL (SMTP not configured): ${resetUrl}`);
    return null;
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: Number(smtpPort) || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: smtpUser, pass: smtpPass },
  });
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || smtpUser,
    to: user.email,
    subject: "Reset your LMS password",
    text: `Reset your password using this link: ${resetUrl}\nThis link expires in 10 minutes.`,
  });
  return null;
};

export const resetPassword = async ({ token, password }) => {
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
  const user = await User.findOne({ resetPasswordToken: hashedToken, resetPasswordExpires: { $gt: new Date() } })
    .select("+password +resetPasswordToken +resetPasswordExpires");
  if (!user) throw new ApiError(400, "Password reset token is invalid or has expired");
  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
  return user;
};
