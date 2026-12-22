import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpenCheck,
  ClipboardList,
  RefreshCw,
  Send,
} from "lucide-react";

import { apiFetch } from "../../services/api";

function toArray(data) {
  return Array.isArray(data) ? data : data?.results || [];
}

function statusStyle(status) {
  if (status === "APPROVED") {
    return "bg-green-100 text-green-700";
  }
  if (status === "REJECTED" || status === "CANCELLED") {
    return "bg-red-100 text-red-700";
  }
  if (status === "UNDER_REVIEW") {
    return "bg-blue-100 text-blue-700";
  }
  return "bg-amber-100 text-amber-700";
}

function formatStatus(status) {
  return (status || "SUBMITTED")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function StudentAdmissions() {
  const [programs, setPrograms] = useState([]);
  const [applications, setApplications] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [programId, setProgramId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [programData, applicationData, departmentData] =
        await Promise.all([
          apiFetch("/students/programs/"),
          apiFetch("/students/admissions/"),
          apiFetch("/students/departments/"),
        ]);
      const availablePrograms = toArray(programData);
      setPrograms(availablePrograms);
      setApplications(toArray(applicationData));
      setDepartments(toArray(departmentData));
      setProgramId((current) =>
        availablePrograms.some((program) => program.id === current)
          ? current
          : availablePrograms[0]?.id || "",
      );
    } catch (requestError) {
      setError(requestError.message || "Unable to load admission data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialLoad = setTimeout(loadData, 0);
    const refreshInterval = setInterval(loadData, 30_000);
    return () => {
      clearTimeout(initialLoad);
      clearInterval(refreshInterval);
    };
  }, [loadData]);

  const departmentNames = useMemo(
    () =>
      new Map(
        departments.map((department) => [department.id, department.name]),
      ),
    [departments],
  );
  const activeProgramIds = useMemo(
    () =>
      new Set(
        applications
          .filter(
            (application) =>
              application.admission_status !== "REJECTED" &&
              application.admission_status !== "CANCELLED",
          )
          .map((application) => application.program),
      ),
    [applications],
  );
  const selectablePrograms = programs.filter(
    (program) => !activeProgramIds.has(program.id),
  );

  const submitApplication = async (event) => {
    event.preventDefault();
    if (!programId) {
      setError("Choose an available program before applying.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const profiles = toArray(await apiFetch("/students/profiles/"));
      if (profiles.length === 0) {
        await apiFetch("/students/profiles/", {
          method: "POST",
          body: {},
        });
      }

      await apiFetch("/students/admissions/", {
        method: "POST",
        body: { program: programId },
      });
      setSuccess("Your application has been submitted for review.");
      await loadData();
    } catch (requestError) {
      setError(requestError.message || "Unable to submit your application.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-amber-600">
            Admissions
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[#0B1F3A]">
            Programs & Applications
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Choose an active program, submit your application, and follow its
            review status here.
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 disabled:opacity-60"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <BookOpenCheck size={20} />
            </div>
            <div>
              <h3 className="font-bold text-[#0B1F3A]">Available programs</h3>
              <p className="text-sm text-slate-500">
                Review your options before applying.
              </p>
            </div>
          </div>

          {loading ? (
            <p className="py-5 text-sm text-slate-500">Loading programs...</p>
          ) : programs.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              No active programs are available right now.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {programs.map((program) => (
                <article
                  key={program.id}
                  className="rounded-xl border border-slate-100 p-4"
                >
                  <p className="font-semibold text-slate-800">{program.name}</p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {program.code} · {program.degree_type}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    {departmentNames.get(program.department) || "Department"} ·{" "}
                    {program.duration_years}{" "}
                    {program.duration_years === 1 ? "year" : "years"}
                  </p>
                  {activeProgramIds.has(program.id) && (
                    <span className="mt-3 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      Application in progress
                    </span>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={submitApplication}
          className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
        >
          <div className="mb-4 flex items-center gap-3">
            <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
              <Send size={20} />
            </div>
            <div>
              <h3 className="font-bold text-[#0B1F3A]">Apply to a program</h3>
              <p className="text-sm text-slate-500">
                Your application will be reviewed by admissions.
              </p>
            </div>
          </div>

          <label
            htmlFor="admission-program"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Program
          </label>
          <select
            id="admission-program"
            value={programId}
            onChange={(event) => setProgramId(event.target.value)}
            disabled={loading || selectablePrograms.length === 0}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 disabled:bg-slate-50"
          >
            {selectablePrograms.length === 0 ? (
              <option value="">No programs available to apply for</option>
            ) : (
              selectablePrograms.map((program) => (
                <option key={program.id} value={program.id}>
                  {program.name} ({program.code})
                </option>
              ))
            )}
          </select>

          <button
            type="submit"
            disabled={loading || submitting || selectablePrograms.length === 0}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#16375f] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ClipboardList size={17} />
            {submitting ? "Submitting..." : "Submit application"}
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <h3 className="text-lg font-bold text-[#0B1F3A]">
          Your applications
        </h3>
        {applications.length === 0 && !loading ? (
          <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
            You have not submitted any program applications yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {applications.map((application) => {
              const program = programs.find(
                (item) => item.id === application.program,
              );
              return (
                <div
                  key={application.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold text-slate-800">
                      {program?.name || "Program application"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {application.application_number} · Submitted{" "}
                      {application.application_date}
                    </p>
                    {application.remarks && (
                      <p className="mt-2 text-sm text-slate-500">
                        {application.remarks}
                      </p>
                    )}
                  </div>
                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(application.admission_status)}`}
                  >
                    {formatStatus(application.admission_status)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
