import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CourseCard from "../../components/CourseCard.jsx";
import { getMyCourses } from "../../services/courseService.js";
export default function MyCoursesPage() { const [courses, setCourses] = useState([]); const [error, setError] = useState(""); useEffect(() => { getMyCourses().then(setCourses).catch((e) => setError(e.response?.data?.message || "Unable to load your courses")); }, []); return <section><div className="flex items-center justify-between"><div><h1 className="text-3xl font-bold">My courses</h1><p className="mt-2 text-slate-500">Create and manage your course library.</p></div><Link className="btn-primary" to="/instructor/courses/new">Create course</Link></div>{error && <p className="mt-5 text-red-600">{error}</p>}<div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">{courses.map((course) => <CourseCard management key={course._id} course={course} />)}</div></section>; }
