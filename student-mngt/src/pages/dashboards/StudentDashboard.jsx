import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  LogOut,
  Settings,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { apiFetch } from "../../services/api";
import FeePayment from "./FeePayment";
import StudentAdmissions from "./StudentAdmissions";
import StudentCourses from "./StudentCourses";

function toArray(data) {
  return Array.isArray(data) ? data : data?.results || [];
}

function StatusBadge({ status }) {
  const styles =
    status === "PAID" ||
    status === "APPROVED" ||
    status === "ACTIVE" ||
    status === "PRESENT"
      ? "bg-green-100 text-green-700"
      : status === "PENDING" ||
          status === "SCHEDULED" ||
          status === "LATE"
        ? "bg-amber-100 text-amber-700"
        : "bg-slate-100 text-slate-600";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${styles}`}>
      {status || "Unknown"}
    </span>
  );
}

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState({
    profile: null,
    profiles: [],
    enrollments: [],
    academicRecords: [],
    attendance: [],
    examinations: [],
    notifications: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([
      apiFetch("/auth/me/"),
      apiFetch("/students/profiles/"),
      apiFetch("/students/enrollments/"),
      apiFetch("/students/academic-records/"),
      apiFetch("/operations/attendance/"),
      apiFetch("/operations/examinations/"),
      apiFetch("/operations/notifications/"),
    ])
      .then(
        ([
          profileResponse,
          profiles,
          enrollments,
          academicRecords,
          attendance,
          examinations,
          notifications,
        ]) => {
          if (!active) {
            return;
          }

          setDashboard({
            profile: profileResponse?.user || null,
            profiles: toArray(profiles),
            enrollments: toArray(enrollments),
            academicRecords: toArray(academicRecords),
            attendance: toArray(attendance),
            examinations: toArray(examinations),
            notifications: toArray(notifications),
          });
        },
      )
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.message || "Unable to load student dashboard.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const activeEnrollment = dashboard.enrollments.find(
    (enrollment) => enrollment.status === "ACTIVE",
  );
  const profile = {
    ...(dashboard.profile || user || {}),
    ...(dashboard.profiles[0] || {}),
  };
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
            <p className="text-sm text-amber-300">STUDENT PORTAL</p>
            <h1 className="mt-2 text-3xl font-bold">
              Welcome, {profile.full_name || profile.fullName || "Student"}
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Your academic overview, records, exams and fee payments.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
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
              label: "Current Semester",
              value: activeEnrollment?.semester || "-",
              icon: GraduationCap,
              color: "bg-blue-100 text-blue-700",
            },
            {
              label: "Academic Records",
              value: dashboard.academicRecords.length,
              icon: BookOpen,
              color: "bg-purple-100 text-purple-700",
            },
            {
              label: "Attendance Rate",
              value: `${attendanceRate}%`,
              icon: CalendarCheck,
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
              <p className="mt-1 text-3xl font-bold text-[#0B1F3A]">
                {loading ? "..." : value}
              </p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#0B1F3A]">
              Academic Records
            </h2>
            <div className="mt-5 space-y-3">
              {dashboard.academicRecords.slice(0, 6).map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-slate-800">
                      {record.course_name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {record.course_code} · Semester {record.semester}
                    </p>
                  </div>
                  <StatusBadge status={record.grade || "No Grade"} />
                </div>
              ))}
              {!loading && dashboard.academicRecords.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-400">
                  No academic records available.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#0B1F3A]">
              Upcoming Examinations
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
                  No examinations scheduled.
                </p>
              )}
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

        <StudentAdmissions />
        <StudentCourses />
        <FeePayment />
      </div>
    </div>
  );
}
