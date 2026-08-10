import { LogOut, GraduationCap } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Outlet, useNavigate } from "react-router-dom";
import { logout } from "../slices/authSlice.js";

const paths = { student: "/student", instructor: "/instructor", admin: "/admin" };

export function DashboardIndex() {
  const role = useSelector((state) => state.auth.user?.role);
  return <Navigate to={paths[role] || "/login"} replace />;
}

export default function DashboardLayout() {
  const dispatch = useDispatch(); const navigate = useNavigate(); const user = useSelector((state) => state.auth.user);
  const handleLogout = () => { dispatch(logout()); navigate("/login"); };
  const dashboardPath = paths[user?.role] || "/dashboard";
  const managementPath = user?.role === "admin" ? "/admin/courses/upload" : user?.role === "instructor" ? "/instructor/courses" : "/courses";
  const managementLabel = user?.role === "admin" ? "Upload course" : user?.role === "instructor" ? "My courses" : "Browse courses";
  return <div className="min-h-screen bg-surface-light dark:bg-surface-dark">
    <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"><div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
      <div className="flex items-center gap-2 text-primary-600 dark:text-primary-400"><GraduationCap /><span className="font-display font-bold">LMS Platform</span></div>
      <div className="flex items-center gap-3"><a className="hidden text-sm font-medium text-primary-600 hover:underline sm:block" href={dashboardPath}>Dashboard</a><a className="hidden text-sm font-medium text-primary-600 hover:underline sm:block" href={managementPath}>{managementLabel}</a><span className="hidden text-sm text-slate-600 dark:text-slate-300 md:block">{user?.name}</span><button onClick={handleLogout} className="btn-secondary gap-2" type="button"><LogOut size={16} />Sign out</button></div>
    </div></header><main className="mx-auto max-w-6xl px-6 py-10"><Outlet /></main>
  </div>;
}
