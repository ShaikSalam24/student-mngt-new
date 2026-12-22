
import {
  Users,
  GraduationCap,
  UserCheck,
  BookOpen,
  TrendingUp,
  TrendingDown,
  Clock,
  ArrowUpRight,
  CalendarDays,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { apiFetch } from "../../services/api";

const statistics = [
  {
    title: "Total Students",
    value: "12,480",
    change: "+12.5%",
    positive: true,
    icon: GraduationCap,
    color: "bg-blue-100 text-blue-700",
  },
  {
    title: "Total Faculty",
    value: "486",
    change: "+5.2%",
    positive: true,
    icon: UserCheck,
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    title: "Total Parents",
    value: "9,850",
    change: "+8.4%",
    positive: true,
    icon: Users,
    color: "bg-purple-100 text-purple-700",
  },
  {
    title: "Active Courses",
    value: "64",
    change: "-2.1%",
    positive: false,
    icon: BookOpen,
    color: "bg-amber-100 text-amber-700",
  },
];

const registrations = [
  {
    name: "Rahul Sharma",
    email: "rahul@example.com",
    course: "Computer Science",
    date: "Dec 12, 2026",
    status: "Pending",
  },
  {
    name: "Priya Reddy",
    email: "priya@example.com",
    course: "Business Administration",
    date: "Dec 12, 2026",
    status: "Pending",
  },
  {
    name: "Arjun Kumar",
    email: "arjun@example.com",
    course: "Information Technology",
    date: "Dec 11, 2026",
    status: "Approved",
  },
  {
    name: "Sneha Patel",
    email: "sneha@example.com",
    course: "Electronics",
    date: "Dec 10, 2026",
    status: "Pending",
  },
];

function AdminOverview() {
  const [pendingApplications, setPendingApplications] = useState(0);

  useEffect(() => {
    let active = true;

    apiFetch("/auth/users/")
      .then((data) => {
        if (!active) {
          return;
        }

        const users = Array.isArray(data) ? data : data?.results || [];
        setPendingApplications(
          users.filter(
            (user) =>
              user.role === "STUDENT" && user.status === "PENDING",
          ).length,
        );
      })
      .catch(() => {
        if (active) {
          setPendingApplications(0);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-7">

      {/* Welcome section */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm font-medium text-amber-600">
            UNIVERSITY OVERVIEW
          </p>
          <h2 className="text-2xl font-bold text-[#0B1F3A] sm:text-3xl">
            Welcome back, Administrator!
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Here's what's happening across your university today.
          </p>
        </div>

        <button className="flex items-center gap-2 self-start rounded-xl bg-[#0B1F3A] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#16375f]">
          <CalendarDays size={18} />
          Academic Year 2026–27
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon;
          const TrendIcon = item.positive ? TrendingUp : TrendingDown;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={23} />
                </div>

                <span
                  className={`flex items-center gap-1 text-xs font-semibold ${
                    item.positive ? "text-emerald-600" : "text-red-500"
                  }`}
                >
                  <TrendIcon size={14} />
                  {item.change}
                </span>
              </div>

              <p className="mt-5 text-sm text-slate-500">
                {item.title}
              </p>

              <h3 className="mt-1 text-3xl font-bold text-[#0B1F3A]">
                {item.value}
              </h3>
            </div>
          );
        })}
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Registration table */}
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm xl:col-span-2">

          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h3 className="font-bold text-[#0B1F3A]">
                Recent Registrations
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Latest user registration requests
              </p>
            </div>

            <Link
              to="/admin/admissions"
              className="flex items-center gap-1 text-sm font-semibold text-amber-600 hover:text-amber-700"
            >
              View all <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Applicant</th>
                  <th className="px-5 py-4">Course</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {registrations.map((person) => (
                  <tr key={person.email} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {person.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {person.email}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {person.course}
                    </td>

                    <td className="px-5 py-4 text-slate-500">
                      {person.date}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          person.status === "Approved"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {person.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick summary */}
        <div className="space-y-6">

          <div className="rounded-2xl bg-[#0B1F3A] p-6 text-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-300">
                  Pending Approvals
                </p>
                <h3 className="mt-2 text-4xl font-bold">
                  {pendingApplications}
                </h3>
              </div>

              <div className="rounded-xl bg-amber-400 p-3 text-[#0B1F3A]">
                <Clock size={25} />
              </div>
            </div>

            <p className="mt-4 text-sm text-slate-300">
              Registration requests waiting for administrator review.
            </p>

            <Link
              to="/admin/admissions"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3 text-sm font-bold text-[#0B1F3A] hover:bg-amber-300"
            >
              Review Applications <ArrowUpRight size={17} />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h3 className="font-bold text-[#0B1F3A]">
              University Activity
            </h3>

            <div className="mt-5 space-y-5">
              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-500">Student Enrollment</span>
                  <span className="font-semibold text-slate-800">82%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-[82%] rounded-full bg-blue-600" />
                </div>
              </div>

              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-500">Faculty Availability</span>
                  <span className="font-semibold text-slate-800">91%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-[91%] rounded-full bg-emerald-500" />
                </div>
              </div>

              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-500">Course Completion</span>
                  <span className="font-semibold text-slate-800">68%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-[68%] rounded-full bg-amber-500" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminOverview;
