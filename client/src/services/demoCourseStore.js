const KEY = "lms_demo_courses";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
export const getDemoCourses = () => read();
export const saveDemoCourse = ({ title, description, category, price, level, material }) => { const id = `demo-${Date.now()}`; const course = { _id: id, slug: id, title, description, category: { name: category }, price: Number(price || 0), level: (level || "Beginner").toLowerCase(), language: "English", isPublished: true, instructor: { name: "College Admin" }, averageRating: 0, ratingCount: 0, thumbnail: {}, material: material || null }; localStorage.setItem(KEY, JSON.stringify([course, ...read()])); return course; };
export const enrollDemoCourse = (course) => { const enrollmentKey = "lms_demo_enrollments"; const enrolled = readEnrollments(); if (!enrolled.some((item) => item.courseId === course._id)) { enrolled.unshift({ courseId: course._id, title: course.title, enrolledAt: new Date().toISOString() }); localStorage.setItem(enrollmentKey, JSON.stringify(enrolled)); } return enrolled; };
const readEnrollments = () => { try { return JSON.parse(localStorage.getItem("lms_demo_enrollments") || "[]"); } catch { return []; } };
export const getDemoEnrollments = () => readEnrollments();
   