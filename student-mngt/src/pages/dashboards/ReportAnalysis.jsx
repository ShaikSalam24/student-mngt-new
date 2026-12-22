import { useEffect, useState } from "react";
import { BarChart3, CreditCard, ClipboardCheck, Bell } from "lucide-react";

import { apiFetch } from "../../services/api";

function MetricCard({ title, value, detail, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-[#0B1F3A]">{value}</p>
        </div>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-400">{detail}</p>
    </div>
  );
}

export default function ReportAnalysis() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    apiFetch("/operations/reports/analysis/")
      .then((data) => {
        if (active) {
          setReport(data);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load report analysis.");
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

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-8 text-slate-500 shadow-sm">
        Loading report analysis...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const attendance = report?.attendance || {};
  const fees = report?.fees || {};
  const examinations = report?.examinations || {};
  const notifications = report?.notifications || {};

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-amber-600">
          Report Analysis
        </p>
        <h1 className="mt-2 text-3xl font-bold text-[#0B1F3A]">
          University Performance
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Live summary from attendance, fees, examinations and notifications.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Attendance Rate"
          value={`${attendance.attendance_rate || 0}%`}
          detail={`${attendance.present || 0} present of ${attendance.total || 0} records`}
          icon={ClipboardCheck}
          color="bg-blue-100 text-blue-700"
        />
        <MetricCard
          title="Paid Fees"
          value={`INR ${fees.paid_amount || 0}`}
          detail={`${fees.paid || 0} paid, ${fees.pending || 0} pending`}
          icon={CreditCard}
          color="bg-emerald-100 text-emerald-700"
        />
        <MetricCard
          title="Average Marks"
          value={examinations.average_marks || 0}
          detail={`${examinations.completed || 0} completed examinations`}
          icon={BarChart3}
          color="bg-amber-100 text-amber-700"
        />
        <MetricCard
          title="Notifications"
          value={notifications.total || 0}
          detail={`${notifications.unread || 0} unread, ${notifications.email_sent || 0} email sent`}
          icon={Bell}
          color="bg-purple-100 text-purple-700"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-[#0B1F3A]">Attendance Breakdown</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
            {[
              ["Present", attendance.present],
              ["Absent", attendance.absent],
              ["Late", attendance.late],
              ["Excused", attendance.excused],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-slate-50 p-4">
                <p className="text-slate-500">{label}</p>
                <p className="mt-1 text-xl font-bold text-[#0B1F3A]">
                  {value || 0}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-[#0B1F3A]">Fee & Exam Status</h2>
          <div className="mt-5 space-y-3 text-sm">
            {[
              ["Fees Pending", fees.pending],
              ["Fees Overdue", fees.overdue],
              ["Exams Scheduled", examinations.scheduled],
              ["Exams Cancelled", examinations.cancelled],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"
              >
                <span className="text-slate-500">{label}</span>
                <span className="font-bold text-[#0B1F3A]">{value || 0}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
