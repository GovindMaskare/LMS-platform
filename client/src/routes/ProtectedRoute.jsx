import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { fetchCurrentUser } from "../slices/authSlice.js";

export default function ProtectedRoute({ roles }) {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user, token, loading } = useSelector((state) => state.auth);

  useEffect(() => { if (token && !user) dispatch(fetchCurrentUser()); }, [dispatch, token, user]);
  if (!token) return <Navigate to="/login" replace state={{ from: location }} />;
  if (loading || !user) return <div className="grid min-h-screen place-items-center text-primary-600">Loading your session…</div>;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
