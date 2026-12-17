
import axiosInstance from "./axiosInstance.js";

export const createPaymentOrder = (courseId) =>
  axiosInstance
    .post("/payments/create-order", { courseId })
    .then(({ data }) => data.data);

export const verifyPayment = (paymentData) =>
  axiosInstance
    .post("/payments/verify", paymentData)
    .then(({ data }) => data.data);

export const enrollFreeCourse = (courseId) =>
  axiosInstance
    .post(`/courses/${courseId}/enroll`)
    .then(({ data }) => data.data);

export const getMyEnrollments = () =>
  axiosInstance
    .get("/enrollments/me")
    .then(({ data }) => data.data.enrollments);
