import { Navigate, Route, Routes } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import LoginPage from "./pages/auth/LoginPage.jsx";
import RegisterPage from "./pages/auth/RegisterPage.jsx";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage.jsx";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage.jsx";
import DashboardStub from "./pages/DashboardStub.jsx";
import DashboardLayout, { DashboardIndex } from "./layouts/DashboardLayout.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import CoursesPage from "./pages/courses/CoursesPage.jsx";
import CourseDetailsPage from "./pages/courses/CourseDetailsPage.jsx";
import MyCoursesPage from "./pages/courses/MyCoursesPage.jsx";
import CreateCoursePage from "./pages/courses/CreateCoursePage.jsx";
import CurriculumPage from "./pages/courses/CurriculumPage.jsx";
import StudentDashboardPage from "./pages/StudentDashboardPage.jsx";
import AdminCourseUploadPage from "./pages/AdminCourseUploadPage.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import VerifyEmailPage from "./pages/auth/VerifyEmailPage.jsx";

function PlaceholderHome() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex items-center gap-2 text-primary-600 dark:text-primary-400">
        <GraduationCap size={32} />
        <span className="font-display text-xl font-bold">LMS Platform</span>
      </div>
      <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
        Learn without limits
      </h1>
      <p className="max-w-md text-slate-500 dark:text-slate-400">
        Build skills with focused courses and a learning experience designed for progress.
      </p>
      <a href="/register" className="btn-primary mt-2">Create your account</a>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<PlaceholderHome />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
      <Route path="/courses" element={<CoursesPage />} />
      <Route path="/courses/:id" element={<CourseDetailsPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardIndex />} />
          <Route element={<ProtectedRoute roles={["student"]} />}><Route path="/student" element={<StudentDashboardPage />} /></Route>
          <Route element={<ProtectedRoute roles={["instructor"]} />}><Route path="/instructor" element={<MyCoursesPage />} /></Route>
          <Route element={<ProtectedRoute roles={["instructor"]} />}><Route path="/instructor/courses" element={<MyCoursesPage />} /><Route path="/instructor/courses/new" element={<CreateCoursePage />} /></Route>
          <Route element={<ProtectedRoute roles={["instructor"]} />}><Route path="/instructor/courses/:id/curriculum" element={<CurriculumPage />} /></Route>
          <Route element={<ProtectedRoute roles={["admin"]} />}><Route path="/admin" element={<AdminDashboardPage />} /></Route>
          <Route element={<ProtectedRoute roles={["admin"]} />}><Route path="/admin/courses/upload" element={<AdminCourseUploadPage />} /></Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
