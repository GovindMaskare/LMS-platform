
import crypto from "node:crypto";
import razorpay from "../config/razorpay.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import Course from "../models/Course.js";
import Payment from "../models/Payment.js";
import Enrollment from "../models/Enrollment.js";
import Progress from "../models/Progress.js";

// Create Razorpay order
export const createOrder = asyncHandler(async (req, res) => {
  const { courseId } = req.body;

  if (!courseId) {
    throw new ApiError(400, "Course ID is required");
  }

  const course = await Course.findOne({
    _id: courseId,
    isPublished: true,
  });

  if (!course) {
    throw new ApiError(404, "Published course not found");
  }

  if (course.price <= 0) {
    throw new ApiError(400, "This course is free");
  }

  const existingEnrollment = await Enrollment.findOne({
    student: req.user._id,
    course: course._id,
  });

  if (existingEnrollment) {
    throw new ApiError(409, "Already enrolled in this course");
  }

  const amount = Math.round(course.price * 100);

  const order = await razorpay.orders.create({
    amount,
    currency: "INR",
    receipt: `course_${course._id}_${Date.now()}`,
    notes: {
      studentId: req.user._id.toString(),
      courseId: course._id.toString(),
    },
  });

  await Payment.create({
    student: req.user._id,
    course: course._id,
    razorpayOrderId: order.id,
    amount,
    currency: "INR",
    status: "created",
  });

  return new ApiResponse(res, 201, "Payment order created", {
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
  });
});

// Verify Razorpay payment
export const verifyPayment = asyncHandler(async (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw new ApiError(400, "Payment details are incomplete");
  }

  const payment = await Payment.findOne({
    razorpayOrderId: razorpay_order_id,
    student: req.user._id,
  });

  if (!payment) {
    throw new ApiError(404, "Payment order not found");
  }

  if (payment.status === "paid") {
    throw new ApiError(409, "Payment already verified");
  }

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  const signatureBuffer = Buffer.from(razorpay_signature);
  const expectedBuffer = Buffer.from(expectedSignature);

  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)
  ) {
    throw new ApiError(400, "Invalid payment signature");
  }

  const order = await razorpay.orders.fetch(razorpay_order_id);

  if (
    order.status !== "paid" ||
    order.amount !== payment.amount ||
    order.currency !== payment.currency
  ) {
    throw new ApiError(400, "Payment amount or order status is invalid");
  }

  const razorpayPayment = await razorpay.payments.fetch(razorpay_payment_id);

  if (
    razorpayPayment.order_id !== razorpay_order_id ||
    razorpayPayment.status !== "captured" ||
    razorpayPayment.amount !== payment.amount ||
    razorpayPayment.currency !== payment.currency
  ) {
    throw new ApiError(400, "Payment is not captured or does not match");
  }

  payment.razorpayPaymentId = razorpay_payment_id;
  payment.status = "paid";
  payment.paidAt = new Date();
  await payment.save();

  const enrollment = await Enrollment.findOneAndUpdate(
    {
      student: req.user._id,
      course: payment.course,
    },
    {
      $setOnInsert: {
        status: "active",
        enrolledAt: new Date(),
      },
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );

  await Progress.findOneAndUpdate(
    {
      student: req.user._id,
      course: payment.course,
    },
    {},
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );

  return new ApiResponse(res, 200, "Payment verified and enrollment successful", {
    payment,
    enrollment,
  });
});
