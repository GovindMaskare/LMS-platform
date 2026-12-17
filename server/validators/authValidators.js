
import { body, validationResult } from "express-validator";
import ApiError from "../utils/ApiError.js";

const password = body("password")
  .isLength({ min: 8 })
  .withMessage("Password must be at least 8 characters long");

const email = body("email")
  .isEmail()
  .withMessage("Please provide a valid email address")
  .normalizeEmail();

export const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return next(new ApiError(400, "Validation failed", errors.array()));
  }

  next();
};

export const registerValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ max: 100 })
    .withMessage("Name must be at most 100 characters"),

  email,
  password,

  // Public signup cannot select any role.
  body("role").not().exists().withMessage("Role selection is not allowed"),

  validate,
];

export const verifyEmailValidator = [
  email,
  body("otp")
    .matches(/^[0-9]{6}$/)
    .withMessage("OTP must be exactly 6 digits"),
  validate,
];

export const loginValidator = [
  email,
  body("password").notEmpty().withMessage("Password is required"),
  validate,
];

export const forgotPasswordValidator = [email, validate];

export const resetPasswordValidator = [password, validate];
