
// Route protection component.
// It prevents unauthenticated users or users with the wrong
// role from accessing restricted dashboard pages.

import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ allowedRoles }) {
  // Get the current user and session loading status.
  const { user, loading } = useAuth();

  // Wait until the saved login session has been checked.
  if (loading) return <p className="route-loading">Loading...</p>;

  // Redirect users who are not logged in to the login page.
  if (!user) return <Navigate to="/login" replace />;

  // Redirect users who do not have the required role.
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Display the requested protected page when access is allowed.
  return <Outlet />;
}
