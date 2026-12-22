
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  GraduationCap,
  Mail,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    // Temporary frontend demo.
    // Later, connect this to the Django password-reset API.
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">

      {/* Left branding panel */}
      <div className="relative hidden min-h-screen overflow-hidden bg-[#0B1F3A] p-12 text-white lg:flex lg:flex-col lg:justify-between">

        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full border border-white/10" />

        <Link to="/" className="relative z-10 flex items-center gap-3">
          <div className="rounded-xl bg-amber-400 p-3 text-[#0B1F3A]">
            <GraduationCap size={30} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-wide">UNIVERA</h1>
            <p className="text-xs tracking-widest text-slate-300">
              UNIVERSITY MANAGEMENT
            </p>
          </div>
        </Link>

        <div className="relative z-10 max-w-lg">
          <span className="mb-5 inline-block rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-xs font-semibold tracking-widest text-amber-300">
            ACCOUNT RECOVERY
          </span>

          <h2 className="mb-6 text-5xl font-bold leading-tight">
            Your learning journey is always within reach.
          </h2>

          <p className="text-lg leading-8 text-slate-300">
            We are here to help you securely regain access to your
            university account.
          </p>

          <div className="mt-10 flex items-center gap-3 text-amber-300">
            <ShieldCheck size={24} />
            <span className="text-sm">
              Your account security matters to us.
            </span>
          </div>
        </div>

        <p className="relative z-10 text-sm text-slate-400">
          © 2026 UNIVERA. All rights reserved.
        </p>
      </div>

      {/* Recovery form */}
      <div className="flex min-h-screen items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">

          <div className="mb-10 lg:hidden">
            <Link to="/" className="flex items-center gap-3">
              <div className="rounded-xl bg-[#0B1F3A] p-3 text-amber-400">
                <GraduationCap size={28} />
              </div>
              <span className="text-2xl font-bold text-[#0B1F3A]">
                UNIVERA
              </span>
            </Link>
          </div>

          {submitted ? (
            <div className="rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-sm sm:p-10">

              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
                <CheckCircle2 size={34} />
              </div>

              <h2 className="mb-3 text-2xl font-bold text-[#0B1F3A]">
                Request Submitted
              </h2>

              <p className="mb-6 leading-7 text-slate-500">
                This is a frontend demo. No recovery email has been sent.
                Once connected to Django, you'll receive instructions
                if the account is eligible for password recovery.
              </p>

              <button
                onClick={() => {
                  setSubmitted(false);
                  setEmail("");
                }}
                className="mb-4 w-full rounded-xl border border-slate-200 py-3 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Try Another Email
              </button>

              <Link
                to="/login"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] py-4 font-semibold text-white hover:bg-[#16375f]"
              >
                Back to Login <ArrowRight size={18} />
              </Link>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-amber-600"
              >
                <ArrowLeft size={17} />
                Back to Login
              </Link>

              <div className="mb-8">
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                  <Mail size={27} />
                </div>

                <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-amber-600">
                  Password Assistance
                </p>

                <h2 className="mb-3 text-3xl font-bold text-[#0B1F3A] sm:text-4xl">
                  Forgot Password?
                </h2>

                <p className="leading-7 text-slate-500">
                  Don't worry! Enter your registered email address.
                  We'll help you recover access to your account.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">

                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                    {error}
                  </div>
                )}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Registered Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      size={18}
                    />

                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-4 pl-11 pr-4 text-sm outline-none transition focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-100"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#0B1F3A] py-4 font-semibold text-white shadow-lg transition hover:bg-[#16375f] disabled:opacity-60"
                >
                  {loading ? "Submitting..." : "Reset Password"}
                  {!loading && <ArrowRight size={18} />}
                </button>
              </form>

              <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
                <ShieldCheck size={16} />
                Secure account recovery
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
