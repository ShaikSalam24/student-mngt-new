
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function RoleBasedRoute({ allowedRoles = [] }) {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-slate-500">Loading your dashboard...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user?.role)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center">
        <h1 className="mb-3 text-4xl font-bold text-[#0B1F3A]">
          403
        </h1>

        <h2 className="mb-2 text-xl font-semibold text-slate-800">
          Access Denied
        </h2>

        <p className="mb-6 text-slate-500">
          You do not have permission to access this page.
        </p>

        <a
          href="/"
          className="rounded-xl bg-[#0B1F3A] px-6 py-3 font-semibold text-white hover:bg-[#16375f]"
        >
          Return Home
        </a>
      </div>
    );
  }

  return <Outlet />;
}

export default RoleBasedRoute;
