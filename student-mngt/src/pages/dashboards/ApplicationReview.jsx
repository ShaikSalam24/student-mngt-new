import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, RefreshCw, XCircle } from "lucide-react";

import { apiFetch } from "../../services/api";

function toArray(data) {
  return Array.isArray(data) ? data : data?.results || [];
}

function formatDate(value) {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleDateString();
}

function formatStatus(status) {
  return (status || "PENDING")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function ApplicationReview() {
  const [activeTab, setActiveTab] = useState("PROGRAMS");
  const [users, setUsers] = useState([]);
  const [admissions, setAdmissions] = useState([]);
  const [filter, setFilter] = useState("SUBMITTED");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [userData, admissionData, profileData, programData] =
        await Promise.all([
          apiFetch("/auth/users/"),
          apiFetch("/students/admissions/"),
          apiFetch("/students/profiles/"),
          apiFetch("/students/programs/"),
        ]);
      const studentUsers = toArray(userData).filter(
        (user) => user.role === "STUDENT",
      );
      const profilesById = new Map(
        toArray(profileData).map((profile) => [profile.id, profile]),
      );
      const usersById = new Map(
        studentUsers.map((user) => [user.id, user]),
      );
      const programsById = new Map(
        toArray(programData).map((program) => [program.id, program]),
      );

      setUsers(studentUsers);
      setAdmissions(
        toArray(admissionData).map((application) => {
          const profile = profilesById.get(application.student);
          return {
            ...application,
            applicant: usersById.get(profile?.auth_user_id),
            programDetails: programsById.get(application.program),
          };
        }),
      );
    } catch (requestError) {
      setError(requestError.message || "Unable to load applications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadApplications);
  }, [loadApplications]);

  const selectTab = (tab) => {
    setActiveTab(tab);
    setFilter(tab === "PROGRAMS" ? "SUBMITTED" : "PENDING");
  };

  const updateAccountStatus = async (application, status) => {
    setUpdatingId(application.id);
    setError("");

    try {
      await apiFetch(`/auth/users/${application.id}/`, {
        method: "PATCH",
        body: { status },
      });
      await loadApplications();
    } catch (requestError) {
      setError(requestError.message || "Unable to update account status.");
    } finally {
      setUpdatingId("");
    }
  };

  const updateAdmissionStatus = async (application, status) => {
    setUpdatingId(application.id);
    setError("");

    try {
      await apiFetch(`/students/admissions/${application.id}/`, {
        method: "PATCH",
        body: { admission_status: status },
      });
      await loadApplications();
    } catch (requestError) {
      setError(requestError.message || "Unable to update application.");
    } finally {
      setUpdatingId("");
    }
  };

  const isProgramTab = activeTab === "PROGRAMS";
  const visibleUsers =
    filter === "ALL"
      ? users
      : users.filter((user) => user.status === filter);
  const visibleAdmissions =
    filter === "ALL"
      ? admissions
      : admissions.filter(
          (application) => application.admission_status === filter,
        );
  const filters = isProgramTab
    ? ["SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED", "ALL"]
    : ["PENDING", "APPROVED", "REJECTED", "ALL"];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-amber-600">
            Admissions
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[#0B1F3A]">
            Review Applications
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Review program applications and student account registrations.
          </p>
        </div>

        <button
          type="button"
          onClick={loadApplications}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
        {[
          { key: "PROGRAMS", label: "Program applications" },
          { key: "ACCOUNTS", label: "Account registrations" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => selectTab(tab.key)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              activeTab === tab.key
                ? "bg-amber-400 text-[#0B1F3A]"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
        {filters.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              filter === status
                ? "bg-slate-800 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {status === "ALL" ? "All" : formatStatus(status)}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          {isProgramTab ? (
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Applicant</th>
                  <th className="px-5 py-4">Program</th>
                  <th className="px-5 py-4">Application</th>
                  <th className="px-5 py-4">Submitted</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleAdmissions.map((application) => {
                  const canReview = [
                    "SUBMITTED",
                    "UNDER_REVIEW",
                  ].includes(application.admission_status);
                  return (
                    <tr key={application.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {application.applicant?.full_name || "Student"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {application.applicant?.email || "-"}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {application.programDetails?.name || "Program"}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {application.application_number}
                      </td>
                      <td className="px-5 py-4 text-slate-500">
                        {formatDate(application.application_date)}
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                          {formatStatus(application.admission_status)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {canReview ? (
                          <div className="flex gap-2">
                            {application.admission_status === "SUBMITTED" && (
                              <button
                                type="button"
                                disabled={updatingId === application.id}
                                onClick={() =>
                                  updateAdmissionStatus(
                                    application,
                                    "UNDER_REVIEW",
                                  )
                                }
                                className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-60"
                              >
                                Review
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={updatingId === application.id}
                              onClick={() =>
                                updateAdmissionStatus(application, "APPROVED")
                              }
                              className="flex items-center gap-1 rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-100 disabled:opacity-60"
                            >
                              <CheckCircle2 size={15} />
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={updatingId === application.id}
                              onClick={() =>
                                updateAdmissionStatus(application, "REJECTED")
                              }
                              className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                            >
                              <XCircle size={15} />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Review complete
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {!loading && visibleAdmissions.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-slate-400"
                    >
                      No program applications match this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Applicant</th>
                  <th className="px-5 py-4">Email</th>
                  <th className="px-5 py-4">Phone</th>
                  <th className="px-5 py-4">Submitted</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleUsers.map((application) => (
                  <tr key={application.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {application.full_name}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {application.email}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {application.phone || "-"}
                    </td>
                    <td className="px-5 py-4 text-slate-500">
                      {formatDate(application.date_joined)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          application.status === "APPROVED"
                            ? "bg-green-100 text-green-700"
                            : application.status === "REJECTED"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {formatStatus(application.status)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {application.status === "PENDING" ? (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={updatingId === application.id}
                            onClick={() =>
                              updateAccountStatus(application, "APPROVED")
                            }
                            className="flex items-center gap-1 rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-100 disabled:opacity-60"
                          >
                            <CheckCircle2 size={15} />
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={updatingId === application.id}
                            onClick={() =>
                              updateAccountStatus(application, "REJECTED")
                            }
                            className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                          >
                            <XCircle size={15} />
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">
                          Review complete
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {!loading && visibleUsers.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-slate-400"
                    >
                      No registrations match this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
