import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  BookOpen,
  CalendarCheck,
  CreditCard,
  LogOut,
  RefreshCw,
  Settings,
  Users,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { apiFetch } from "../../services/api";

function toArray(data) {
  return Array.isArray(data) ? data : data?.results || [];
}

function StatusBadge({ status }) {
  const style =
    status === "PAID" ||
    status === "ACTIVE" ||
    status === "APPROVED" ||
    status === "PRESENT"
      ? "bg-green-100 text-green-700"
      : status === "PENDING" ||
          status === "SCHEDULED" ||
          status === "LATE"
        ? "bg-amber-100 text-amber-700"
        : "bg-slate-100 text-slate-600";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${style}`}>
      {status || "Unknown"}
    </span>
  );
}

export default function ParentDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState({
    profile: null,
    profiles: [],
    relationships: [],
    courseRegistrations: [],
    attendance: [],
    fees: [],
    examinations: [],
    notifications: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const isMounted = useRef(false);

  const loadDashboard = useCallback(async () => {
    if (!isMounted.current) {
      return;
    }

    setLoading(true);
    setError("");
    try {
      const [
        profileResponse,
        profiles,
        relationships,
        courseRegistrations,
        attendance,
        fees,
        examinations,
        notifications,
      ] = await Promise.all([
        apiFetch("/auth/me/"),
        apiFetch("/parents/profiles/"),
        apiFetch("/parents/relationships/"),
        apiFetch("/students/course-registrations/"),
        apiFetch("/operations/attendance/"),
        apiFetch("/operations/fees/"),
        apiFetch("/operations/examinations/"),
        apiFetch("/operations/notifications/"),
      ]);
      if (!isMounted.current) {
        return;
      }

      setDashboard({
        profile: profileResponse?.user || null,
        profiles: toArray(profiles),
        relationships: toArray(relationships),
        courseRegistrations: toArray(courseRegistrations),
        attendance: toArray(attendance),
        fees: toArray(fees),
        examinations: toArray(examinations),
        notifications: toArray(notifications),
      });
    } catch (requestError) {
      if (isMounted.current) {
        setError(requestError.message || "Unable to load parent dashboard.");
      }
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    isMounted.current = true;
    const initialLoad = setTimeout(loadDashboard, 0);
    const refreshInterval = setInterval(loadDashboard, 30_000);

    return () => {
      isMounted.current = false;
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
  const activeRelationships = dashboard.relationships.filter(
    (relationship) => relationship.status === "ACTIVE",
  );
  const activeStudentIds = new Set(
    activeRelationships.map((relationship) => relationship.student_auth_user_id),
  );
  const visibleCourseRegistrations = dashboard.courseRegistrations.filter(
    (registration) => activeStudentIds.has(registration.student_auth_user_id),
  );
  const pendingFees = dashboard.fees.filter(
    (fee) => fee.status !== "PAID",
  );
  const presentAttendance = dashboard.attendance.filter(
    (record) => record.status === "PRESENT",
  ).length;
  const attendanceRate =
    dashboard.attendance.length > 0
      ? Math.round(
          (presentAttendance / dashboard.attendance.length) * 100,
        )
      : 0;

  return (
    <div className="min-h-screen bg-slate-100 p-5 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#0B1F3A] p-6 text-white sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-amber-300">PARENT PORTAL</p>
            <h1 className="mt-2 text-3xl font-bold">
              Welcome, {profile.full_name || profile.fullName || "Parent"}
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Monitor linked students, attendance, fees and examinations.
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
              label: "Linked Students",
              value: activeRelationships.length,
              icon: Users,
              color: "bg-blue-100 text-blue-700",
            },
            {
              label: "Attendance Rate",
              value: `${attendanceRate}%`,
              icon: CalendarCheck,
              color: "bg-green-100 text-green-700",
            },
            {
              label: "Pending Fees",
              value: pendingFees.length,
              icon: CreditCard,
              color: "bg-amber-100 text-amber-700",
            },
            {
              label: "Notifications",
              value: dashboard.notifications.length,
              icon: Bell,
              color: "bg-purple-100 text-purple-700",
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
              <p className="mt-1 text-3xl font-bold text-[#0B1F3A]">
                {loading ? "..." : value}
              </p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#0B1F3A]">
              Linked Students
            </h2>
            <div className="mt-5 space-y-3">
              {activeRelationships.map((relationship) => (
                <div
                  key={relationship.id}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-4"
                >
                  <div>
                    <p className="font-semibold text-slate-800">
                      Student {relationship.student_auth_user_id}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {relationship.relationship_type}
                      {relationship.is_primary ? " · Primary" : ""}
                    </p>
                  </div>
                  <StatusBadge status={relationship.status} />
                </div>
              ))}
              {!loading && activeRelationships.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-400">
                  No active student relationships.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#0B1F3A]">
              Parent Profile
            </h2>
            <div className="mt-5 space-y-4 text-sm">
              {[
                ["Phone", profile.phone],
                ["Occupation", profile.occupation],
                ["Address", profile.address],
                ["City", profile.city],
                ["State", profile.state],
                ["Postal Code", profile.postal_code],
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
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <BookOpen size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#0B1F3A]">
                Linked students' courses
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Current course registrations for your active student relationships.
              </p>
            </div>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {visibleCourseRegistrations.map((registration) => (
              <div
                key={registration.id}
                className="rounded-xl border border-slate-100 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-800">
                      {registration.course_name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {registration.course_code} · Semester {registration.semester}
                    </p>
                  </div>
                  <StatusBadge status={registration.status} />
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Student{" "}
                  {registration.student_admission_number ||
                    String(registration.student_auth_user_id).slice(-8)}{" "}
                  · {registration.academic_year}
                </p>
              </div>
            ))}
            {!loading && visibleCourseRegistrations.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-400 md:col-span-2">
                No course registrations are available for your linked students.
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#0B1F3A]">
              Recent Attendance
            </h2>
            <div className="mt-5 space-y-3">
              {dashboard.attendance.slice(0, 6).map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-slate-800">
                      {record.course_code}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {record.attendance_date}
                    </p>
                  </div>
                  <StatusBadge status={record.status} />
                </div>
              ))}
              {!loading && dashboard.attendance.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-400">
                  No attendance records available.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#0B1F3A]">
              Examinations
            </h2>
            <div className="mt-5 space-y-3">
              {dashboard.examinations.slice(0, 6).map((exam) => (
                <div
                  key={exam.id}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-slate-800">
                      {exam.exam_name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {exam.course_code} · {exam.exam_date}
                    </p>
                  </div>
                  <StatusBadge status={exam.status} />
                </div>
              ))}
              {!loading && dashboard.examinations.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-400">
                  No examination records available.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#0B1F3A]">Fee Status</h2>
            <div className="mt-5 space-y-3">
              {dashboard.fees.slice(0, 6).map((fee) => (
                <div
                  key={fee.id}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-slate-800">
                      {fee.fee_type}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      INR {fee.amount} · Due {fee.due_date}
                    </p>
                  </div>
                  <StatusBadge status={fee.status} />
                </div>
              ))}
              {!loading && dashboard.fees.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-400">
                  No fee records available.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#0B1F3A]">Notifications</h2>
            <div className="mt-5 space-y-3">
              {dashboard.notifications.slice(0, 6).map((notification) => (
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
                <p className="py-6 text-center text-sm text-slate-400">
                  No notifications available.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
