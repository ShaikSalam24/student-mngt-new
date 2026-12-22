
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    terms: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (formData.fullName.trim().length < 3) {
      setError("Please enter your full name.");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^\+?[0-9]{10,15}$/.test(formData.phone)) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!formData.terms) {
      setError("Please accept the terms and conditions.");
      return;
    }

    setLoading(true);

    // Temporary frontend demo.
    // Replace this with the Django registration API later.
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
    }, 1000);
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-800 outline-none transition focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-100";

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">

      {/* Left branding panel */}
      <div className="relative hidden overflow-hidden bg-[#0B1F3A] p-12 text-white lg:flex lg:flex-col lg:justify-between">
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
            YOUR FUTURE STARTS HERE
          </span>

          <h2 className="mb-6 text-5xl font-bold leading-tight">
            Become part of a community that inspires greatness.
          </h2>

          <p className="text-lg leading-8 text-slate-300">
            Join UNIVERA and take the next step in your academic journey.
            Discover opportunities, connect with educators, and achieve more.
          </p>

          <div className="mt-10 flex items-center gap-4">
            <div className="flex -space-x-3">
              {["S", "A", "R", "M"].map((letter) => (
                <div
                  key={letter}
                  className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#0B1F3A] bg-amber-400 font-bold text-[#0B1F3A]"
                >
                  {letter}
                </div>
              ))}
            </div>
            <p className="text-sm text-slate-300">
              A community built around learning and growth.
            </p>
          </div>
        </div>

        <p className="relative z-10 text-sm text-slate-400">
          © 2026 UNIVERA. All rights reserved.
        </p>
      </div>

      {/* Registration form */}
      <div className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-lg">

          <div className="mb-8 lg:hidden">
            <Link to="/" className="flex items-center gap-3">
              <div className="rounded-xl bg-[#0B1F3A] p-3 text-amber-400">
                <GraduationCap size={28} />
              </div>
              <span className="text-2xl font-bold text-[#0B1F3A]">
                UNIVERA
              </span>
            </Link>
          </div>

          {success ? (
            <div className="rounded-3xl border border-green-100 bg-white p-8 text-center shadow-sm sm:p-10">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
                <CheckCircle2 size={34} />
              </div>

              <h2 className="mb-3 text-2xl font-bold text-[#0B1F3A]">
                Registration Submitted!
              </h2>

              <p className="mb-6 leading-7 text-slate-500">
                Your registration request has been submitted in this demo.
                Your account will require administrator approval before access
                is granted.
              </p>

              <div className="mb-7 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                <ShieldCheck className="mx-auto mb-2" size={24} />
                Account status: Pending approval
              </div>

              <Link
                to="/login"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-6 py-4 font-semibold text-white transition hover:bg-[#16375f]"
              >
                Go to Login <ArrowRight size={18} />
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-amber-600">
                  Create your account
                </p>

                <h2 className="mb-3 text-3xl font-bold text-[#0B1F3A] sm:text-4xl">
                  Join UNIVERA
                </h2>

                <p className="text-slate-500">
                  Enter your details to submit your registration request.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">

                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                    {error}
                  </div>
                )}

                {/* Full name */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      className={inputClass}
                      required
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className={inputClass}
                      required
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+91 9876543210"
                      className={inputClass}
                      required
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Minimum 8 characters"
                      className={inputClass}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Confirm password */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Re-enter your password"
                      className={inputClass}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Terms */}
                <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-slate-600">
                  <input
                    type="checkbox"
                    name="terms"
                    checked={formData.terms}
                    onChange={handleChange}
                    className="mt-1 h-4 w-4 accent-amber-500"
                  />
                  <span>
                    I agree to the{" "}
                    <a href="#terms" className="font-semibold text-amber-600">
                      Terms and Conditions
                    </a>{" "}
                    and Privacy Policy.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#0B1F3A] py-4 font-semibold text-white shadow-lg shadow-blue-950/10 transition hover:bg-[#16375f] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Submitting..." : "Create Account"}
                  {!loading && <ArrowRight size={18} />}
                </button>
              </form>

              <p className="mt-7 text-center text-sm text-slate-500">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-bold text-amber-600 hover:text-amber-700"
                >
                  Sign in
                </Link>
              </p>

              <p className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
                <ShieldCheck size={15} />
                Your information is handled securely.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Register;
