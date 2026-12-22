import { useCallback, useEffect, useMemo, useState } from "react";
import { BookOpen, RefreshCw, UserPlus, XCircle } from "lucide-react";

import { apiFetch } from "../../services/api";

function toArray(data) {
  return Array.isArray(data) ? data : data?.results || [];
}

export default function StudentCourses() {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadCourses = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [courseData, departmentData, registrationData] =
        await Promise.all([
          apiFetch("/students/courses/"),
          apiFetch("/students/departments/"),
          apiFetch("/students/course-registrations/"),
        ]);
      setCourses(toArray(courseData));
      setDepartments(toArray(departmentData));
      setRegistrations(toArray(registrationData));
    } catch (requestError) {
      setError(requestError.message || "Unable to load courses.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialLoad = setTimeout(loadCourses, 0);
    const refreshInterval = setInterval(loadCourses, 30_000);
    return () => {
      clearTimeout(initialLoad);
      clearInterval(refreshInterval);
    };
  }, [loadCourses]);

  const departmentNames = useMemo(
    () => new Map(departments.map(({ id, name }) => [id, name])),
    [departments],
  );
  const registrationByCourse = useMemo(
    () => {
      const currentRegistrations = new Map();
      registrations.forEach((registration) => {
        if (!currentRegistrations.has(registration.course)) {
          currentRegistrations.set(registration.course, registration);
        }
      });
      return currentRegistrations;
    },
    [registrations],
  );

  const registerForCourse = async (course) => {
    setWorkingId(course.id);
    setError("");
    setMessage("");

    try {
      await apiFetch("/students/course-registrations/", {
        method: "POST",
        body: { course: course.id },
      });
      setMessage(`Registered for ${course.code} successfully.`);
      await loadCourses();
    } catch (requestError) {
      setError(requestError.message || "Unable to register for this course.");
    } finally {
      setWorkingId("");
    }
  };

  const dropCourse = async (registration) => {
    setWorkingId(registration.id);
    setError("");
    setMessage("");

    try {
      await apiFetch(
        `/students/course-registrations/${registration.id}/drop/`,
        { method: "POST", body: {} },
      );
      setMessage(`${registration.course_code} has been dropped.`);
      await loadCourses();
    } catch (requestError) {
      setError(requestError.message || "Unable to drop this course.");
    } finally {
      setWorkingId("");
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-amber-600">
            Academics
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[#0B1F3A]">
            Course selection
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Register for active courses and manage your current-term schedule.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Course registration requires an active program enrollment after
            admission approval.
          </p>
        </div>
        <button
          type="button"
          onClick={loadCourses}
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
      {message && (
        <div className="rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => {
          const registration = registrationByCourse.get(course.id);
          const isActive = registration?.status === "ACTIVE";
          return (
            <article
              key={course.id}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
                  <BookOpen size={20} />
                </div>
                {registration && (
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      isActive
                        ? "bg-green-100 text-green-700"
                        : registration.status === "COMPLETED"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {registration.status}
                  </span>
                )}
              </div>
              <h3 className="mt-4 font-bold text-[#0B1F3A]">{course.name}</h3>
              <p className="mt-1 text-sm font-medium text-slate-500">
                {course.code} · {departmentNames.get(course.department) || "Department"}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Semester {course.semester} · {course.credits} credits
              </p>
              {course.description && (
                <p className="mt-3 line-clamp-3 text-sm text-slate-600">
                  {course.description}
                </p>
              )}
              {registration ? (
                <div className="mt-4 flex items-center justify-between gap-3">
                  <p className="text-xs text-slate-400">
                    {registration.academic_year}
                  </p>
                  {isActive && (
                    <button
                      type="button"
                      onClick={() => dropCourse(registration)}
                      disabled={workingId === registration.id}
                      className="flex items-center gap-1 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
                    >
                      <XCircle size={15} />
                      {workingId === registration.id ? "Dropping..." : "Drop"}
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => registerForCourse(course)}
                  disabled={Boolean(workingId)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#16375f] disabled:opacity-60"
                >
                  <UserPlus size={17} />
                  {workingId === course.id ? "Registering..." : "Register"}
                </button>
              )}
            </article>
          );
        })}
        {!loading && courses.length === 0 && (
          <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 md:col-span-2 xl:col-span-3">
            No active courses are available for registration.
          </div>
        )}
      </div>
    </section>
  );
}
