import axiosInstance from "./axiosInstance.js";
import { getDemoCourses } from "./demoCourseStore.js";
export const getCourses = () => axiosInstance.get("/courses").then(({ data }) => [...getDemoCourses(), ...(Array.isArray(data.data.courses) ? data.data.courses : [])]).catch(() => getDemoCourses());
export const getCourse = (id) => axiosInstance.get(`/courses/${id}`).then(({ data }) => data.data).catch(() => { const course = getDemoCourses().find((item) => item._id === id || item.slug === id); if (!course) return Promise.reject(new Error("Course not found")); return { course, modules: [] }; });
export const getMyCourses = () => axiosInstance.get("/courses/mine").then(({ data }) => data.data.courses);
export const getCategories = () => axiosInstance.get("/categories").then(({ data }) => data.data.categories);
