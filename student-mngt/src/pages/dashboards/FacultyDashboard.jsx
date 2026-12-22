import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  Building2,
  BookOpen,
  LogOut,
  RefreshCw,
  Settings,
  UserCheck,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { apiFetch } from "../../services/api";

function toArray(data) {
  return Array.isArray(data) ? data : data?.results || [];
}

export default function FacultyDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState({
    profile: null,
    profiles: [],
    assignments: [],
    courses: [],
    departments: [],
    notifications: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [
        profileResponse,
        profiles,
        assignments,
        departments,
        notifications,
        courses,
      ] = await Promise.all([
        apiFetch("/auth/me/"),
        apiFetch("/faculty/profiles/"),
        apiFetch("/faculty/assignments/"),
        apiFetch("/faculty/departments/"),
        apiFetch("/operations/notifications/"),
        apiFetch("/students/courses/?is_active=true"),
      ]);
      setDashboard({
        profile: profileResponse?.user || null,
        profiles: toArray(profiles),
        assignments: toArray(assignments),
        departments: toArray(departments),
        notifications: toArray(notifications),
        courses: toArray(courses),
      });
    } catch (requestError) {
      setError(requestError.message || "Unable to load faculty dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialLoad = setTimeout(loadDashboard, 0);
    const refreshInterval = setInterval(loadDashboard, 30_000);
    return () => {
      clearTimeout(initialLoad);
      clearInterval(refreshInterval);
    };
  }, [loadDashboard]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const profile = {
    ...(dashboard.profile || user || {}),
    ...(dashboard.profiles[0] || {}),
  };

  return (
    <div className="min-h-screen bg-slate-100 p-5 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#0B1F3A] p-6 text-white sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-amber-300">FACULTY PORTAL</p>
            <h1 className="mt-2 text-3xl font-bold">
              Welcome, {profile.full_name || profile.fullName || "Faculty"}
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Teaching assignments, departments and university notices.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={loadDashboard}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold hover:bg-white/20 disabled:opacity-60"
            >
              <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
            <Link
              to="/settings"
              className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold hover:bg-white/20"
            >
              <Settings size={18} />
              Settings
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl bg-red-500/20 px-4 py-3 text-sm font-semibold hover:bg-red-500/30"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Teaching Assignments",
              value: dashboard.assignments.length,
              icon: BookOpen,
              color: "bg-blue-100 text-blue-700",
            },
            {
              label: "Departments",
              value: dashboard.departments.length,
              icon: Building2,
              color: "bg-purple-100 text-purple-700",
            },
            {
              label: "Employee Number",
              value: profile.employee_number || "-",
              icon: UserCheck,
              color: "bg-green-100 text-green-700",
            },
            {
              label: "Notifications",
              value: dashboard.notifications.length,
              icon: Bell,
              color: "bg-amber-100 text-amber-700",
            },
          ].map(({ label, value, icon: Icon, color }) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className={`mb-4 inline-flex rounded-xl p-3 ${color}`}>
                <Icon size={21} />
              </div>
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-1 text-2xl font-bold text-[#0B1F3A]">
                {loading ? "..." : value}
              </p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#0B1F3A]">
              Teaching Assignments
            </h2>
            <div className="mt-5 space-y-3">
              {dashboard.assignments.map((assignment) => (
                <div
                  key={assignment.id}
                  className="rounded-xl bg-slate-50 px-4 py-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-800">
                        {assignment.course_name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {assignment.course_code} · Semester{" "}
                        {assignment.semester}
                        {assignment.section
                          ? ` · Section ${assignment.section}`
                          : ""}
                      </p>
                    </div>
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                      {assignment.status}
                    </span>
                  </div>
                  {assignment.schedule && (
                    <p className="mt-3 text-sm text-slate-500">
                      {assignment.schedule}
                    </p>
                  )}
                  {dashboard.courses.find(
                    (course) => course.code === assignment.course_code,
                  ) && (
                    <p className="mt-2 text-xs text-slate-500">
                      {dashboard.courses.find(
                        (course) => course.code === assignment.course_code,
                      ).credits}{" "}
                      credits
                    </p>
                  )}
                </div>
              ))}
              {!loading && dashboard.assignments.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-400">
                  No teaching assignments available.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#0B1F3A]">
              Active course catalog
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Catalog courses and their current teaching assignment status.
            </p>
            <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {dashboard.courses.map((course) => {
                const assigned = dashboard.assignments.some(
                  (assignment) => assignment.course_code === course.code,
                );
                return (
                  <div
                    key={course.id}
                    className="rounded-xl border border-slate-100 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-800">
                          {course.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {course.code} · Semester {course.semester} ·{" "}
                          {course.credits} credits
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          assigned
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {assigned ? "Assigned" : "Unassigned"}
                      </span>
                    </div>
                  </div>
                );
              })}
              {!loading && dashboard.courses.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-400 md:col-span-2 xl:col-span-3">
                  No active courses in the catalog.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#0B1F3A]">
              Faculty Profile
            </h2>
            <div className="mt-5 space-y-4 text-sm">
              {[
                ["Designation", profile.designation],
                ["Specialization", profile.specialization],
                ["Phone", profile.phone],
                ["Office", profile.office_location],
                ["Joining Date", profile.joining_date],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-slate-100 pb-3"
                >
                  <span className="text-slate-500">{label}</span>
                  <span className="text-right font-semibold text-slate-800">
                    {value || "-"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-[#0B1F3A]">Notifications</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {dashboard.notifications.slice(0, 4).map((notification) => (
              <div
                key={notification.id}
                className="rounded-xl border border-slate-100 p-4"
              >
                <p className="font-semibold text-slate-800">
                  {notification.title}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  {notification.message}
                </p>
              </div>
            ))}
            {!loading && dashboard.notifications.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-400 md:col-span-2">
                No notifications available.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
