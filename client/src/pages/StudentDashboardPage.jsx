import { useEffect, useState } from "react";
import { BookOpen, Award, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import axiosInstance from "../services/axiosInstance.js";
import { getDemoCourses, getDemoEnrollments } from "../services/demoCourseStore.js";

function StatCard({ icon: Icon, label, value, accent = false }) {
  return <article className="card flex items-center gap-4"><span className={`rounded-xl p-3 ${accent ? "bg-accent-100 text-accent-700 dark:bg-accent-900 dark:text-accent-200" : "bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200"}`}><Icon size={22} /></span><div><p className="text-sm text-slate-500 dark:text-slate-400">{label}</p><p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p></div></article>;
}

export default function StudentDashboardPage() {
  const [enrollments, setEnrollments] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  useEffect(() => { const local = getDemoEnrollments().map((item) => ({ _id: item.courseId, status: "active", course: getDemoCourses().find((course) => course._id === item.courseId) })).filter((item) => item.course); axiosInstance.get("/enrollments/me").then(({ data }) => setEnrollments([...local, ...(data.data.enrollments || [])])).catch(() => setEnrollments(local)).finally(() => setLoading(false)); }, []);
  const completed = enrollments.filter((item) => item.status === "completed").length;
  return <section><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase tracking-wide text-accent-600">Learning dashboard</p><h1 className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">Keep your momentum</h1><p className="mt-2 text-slate-600 dark:text-slate-300">Pick up where you left off and track your progress.</p></div><Link className="btn-primary" to="/courses">Browse courses</Link></div><div className="mt-8 grid gap-4 sm:grid-cols-3"><StatCard icon={BookOpen} label="Enrolled courses" value={enrollments.length} /><StatCard icon={Clock3} label="In progress" value={enrollments.length - completed} /><StatCard icon={Award} label="Completed" value={completed} accent /></div>{loading && <p className="mt-8 text-primary-600">Loading your courses…</p>}{error && <p className="mt-8 text-red-600">{error}</p>}{!loading && !error && <section className="mt-10"><h2 className="text-xl font-bold text-slate-900 dark:text-white">My courses</h2>{enrollments.length ? <div className="mt-4 grid gap-5 md:grid-cols-2">{enrollments.map(({ _id, course, status }) => <article className="card" key={_id}>
    {course?.thumbnail?.url && (
  <img
    src={course.thumbnail.url}
    alt={course.title}
    className="mb-4 h-40 w-full rounded-lg object-cover"
  />
)}
    <div className="flex items-start justify-between gap-4"><div><h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{course?.title}</h3><p className="mt-1 text-sm text-slate-500">{course?.instructor?.name || "Instructor"}</p></div><span className="rounded-full bg-primary-100 px-2.5 py-1 text-xs font-semibold capitalize text-primary-700 dark:bg-primary-900 dark:text-primary-200">{status}</span></div><Link className="btn-secondary mt-5" to={`/courses/${course?.slug || course?._id}`}>View course</Link></article>)}</div> : <div className="card mt-4"><p className="text-slate-600 dark:text-slate-300">You have not enrolled in a course yet.</p><Link className="mt-4 inline-block text-primary-600 hover:underline" to="/courses">Explore available courses</Link></div>}</section>}</section>;
}
