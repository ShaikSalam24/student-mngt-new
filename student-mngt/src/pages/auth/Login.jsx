
import { useState } from "react";
import { Link, } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import { ApiError, apiFetch } from "../../services/api";
import {
  GraduationCap,
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  BookOpen,
  Users,
  Award,
} from "lucide-react";

function getApiErrorMessage(data) {
  const message =
    data?.detail ||
    data?.error ||
    data?.non_field_errors?.[0] ||
    data?.email?.[0] ||
    data?.password?.[0];

  return message || "Unable to sign in. Please check your credentials.";
}

export default function Login() {

const { login } = useAuth();
const navigate = useNavigate();
const location = useLocation();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });



  
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setLoginError("");
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email address is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must contain at least 8 characters";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

 
const handleSubmit = async (e) => {
  e.preventDefault();
  setLoginError("");

  if (!validateForm()) {
    return;
  }

  setLoading(true);

  try {
    const response = await apiFetch("/auth/login/", {
      auth: false,
      method: "POST",
      body: {
        email: formData.email.trim(),
        password: formData.password,
      },
    });

    const backendUser = response?.user;
    const accessToken = response?.tokens?.access;

    if (!backendUser || !accessToken) {
      setLoginError("The login response was incomplete. Please try again.");
      return;
    }

    if (backendUser.status !== "APPROVED") {
      setLoginError("Your account is pending administrator approval.");
      return;
    }

    const user = {
      ...backendUser,
      fullName: backendUser.full_name || backendUser.fullName,
    };

    login(user, accessToken);

    const dashboardRoutes = {
      SUPER_ADMIN: "/super-admin/dashboard",
      ADMIN: "/admin",
      STUDENT: "/student/dashboard",
      FACULTY: "/faculty/dashboard",
      PARENT: "/parent/dashboard",
    };

    const destination =
      dashboardRoutes[user.role] || "/";

    navigate(
      location.state?.from?.pathname || destination,
      { replace: true }
    );
  } catch (error) {
    console.error("Login request failed:", error);
    setLoginError(
      error instanceof ApiError
        ? getApiErrorMessage(error.data)
        : "Unable to connect to the API gateway. Make sure the backend services are running.",
    );
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="flex min-h-screen bg-white">

      {/* LEFT SIDE - UNIVERSITY BRANDING */}

      <div className="relative hidden w-1/2 overflow-hidden bg-blue-950 lg:flex">

        <img
          src="https://images.unsplash.com/photo-1562774053-701939374585?w=1200"
          alt="University campus"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />

        <div className="absolute inset-0 bg-gradient-to-br from-blue-950/95 via-blue-950/85 to-blue-900/80" />

        <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">

          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-amber-500 text-blue-950">
              <GraduationCap size={34} />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-wide text-white">
                UNIVERA
              </h1>
              <p className="text-xs uppercase tracking-[0.2em] text-blue-200">
                University Management
              </p>
            </div>
          </Link>

          <div className="max-w-xl">

            <p className="mb-5 text-sm font-bold uppercase tracking-[0.25em] text-amber-400">
              Welcome to Your University
            </p>

            <h2 className="text-5xl font-extrabold leading-tight text-white xl:text-6xl">
              Your Education.
              <span className="block text-amber-400">
                Your Future.
              </span>
              Your Success.
            </h2>

            <p className="mt-7 max-w-lg text-lg leading-8 text-blue-100">
              Access your academic journey through one unified
              university management platform. Learn, connect,
              grow and achieve your ambitions.
            </p>

            <div className="mt-10 grid grid-cols-2 gap-5">

              {[
                {
                  icon: BookOpen,
                  title: "Smart Learning",
                  desc: "Manage your academic activities",
                },
                {
                  icon: Users,
                  title: "Campus Community",
                  desc: "Stay connected with faculty",
                },
                {
                  icon: Award,
                  title: "Academic Growth",
                  desc: "Track your achievements",
                },
                {
                  icon: ShieldCheck,
                  title: "Secure Access",
                  desc: "Protected user accounts",
                },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex gap-3">
                  <Icon className="mt-1 shrink-0 text-amber-400" size={23} />

                  <div>
                    <h3 className="font-bold text-white">{title}</h3>
                    <p className="mt-1 text-xs leading-5 text-blue-200">
                      {desc}
                    </p>
                  </div>
                </div>
              ))}

            </div>
          </div>

          <p className="text-xs text-blue-300">
            © {new Date().getFullYear()} Univera University. All rights reserved.
          </p>

        </div>
      </div>

      {/* RIGHT SIDE - LOGIN FORM */}

      <div className="flex min-h-screen w-full items-center justify-center px-6 py-12 lg:w-1/2">

        <div className="w-full max-w-md">

          {/* Mobile Logo */}

          <Link to="/" className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-950 text-amber-400">
              <GraduationCap size={30} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold text-blue-950">
                UNIVERA
              </h1>
              <p className="text-[10px] uppercase tracking-widest text-gray-500">
                University Management
              </p>
            </div>
          </Link>

          {/* Heading */}

          <div className="mb-9">

            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <GraduationCap size={30} />
            </div>

            <p className="text-sm font-bold uppercase tracking-widest text-amber-600">
              Welcome Back
            </p>

            <h2 className="mt-3 text-4xl font-extrabold text-blue-950">
              Sign In
            </h2>

            <p className="mt-3 leading-7 text-gray-500">
              Enter your credentials to access your university portal.
            </p>

          </div>

          {/* Login Form */}

          <form onSubmit={handleSubmit} className="space-y-6" noValidate>

            {/* Email */}

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-bold text-gray-700"
              >
                Email Address
              </label>

              <div className={`flex items-center rounded-lg border bg-white px-4 transition focus-within:border-blue-900 focus-within:ring-2 focus-within:ring-blue-900/10 ${
                errors.email ? "border-red-500" : "border-gray-200"
              }`}>

                <Mail className="shrink-0 text-gray-400" size={19} />

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email address"
                  autoComplete="email"
                  className="w-full bg-transparent px-3 py-4 text-sm text-gray-800 outline-none placeholder:text-gray-400"
                />

              </div>

              {errors.email && (
                <p className="mt-2 text-xs text-red-600">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}

            <div>

              <label
                htmlFor="password"
                className="mb-2 block text-sm font-bold text-gray-700"
              >
                Password
              </label>

              <div className={`flex items-center rounded-lg border bg-white px-4 transition focus-within:border-blue-900 focus-within:ring-2 focus-within:ring-blue-900/10 ${
                errors.password ? "border-red-500" : "border-gray-200"
              }`}>

                <Lock className="shrink-0 text-gray-400" size={19} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full bg-transparent px-3 py-4 text-sm text-gray-800 outline-none placeholder:text-gray-400"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="shrink-0 text-gray-400 hover:text-blue-950"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>

              </div>

              {errors.password && (
                <p className="mt-2 text-xs text-red-600">
                  {errors.password}
                </p>
              )}

            </div>

            {/* Remember Me & Forgot Password */}

            <div className="flex flex-wrap items-center justify-between gap-3">

              <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 accent-blue-950"
                />
                Remember me
              </label>

              <Link
                to="/forgot-password"
                className="text-sm font-bold text-blue-900 hover:text-amber-600"
              >
                Forgot Password?
              </Link>

            </div>

            {/* Login Error */}

            {loginError && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {loginError}
              </div>
            )}

            {/* Submit */}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-950 px-6 py-4 font-bold text-white shadow-lg transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Signing In...
                </>
              ) : (
                <>
                  Sign In to Your Account
                  <ArrowRight size={19} />
                </>
              )}
            </button>

          </form>

          {/* Registration Link */}

          <div className="mt-9 border-t border-gray-100 pt-7 text-center">

            <p className="text-sm text-gray-500">
              Don't have an account?
              <Link
                to="/register"
                className="ml-1 font-bold text-blue-950 hover:text-amber-600"
              >
                Register Now
              </Link>
            </p>

            <div className="mt-7 flex items-center justify-center gap-2 text-xs text-gray-400">
              <ShieldCheck size={16} />
              Secure University Portal
            </div>

          </div>

          <div className="mt-8 text-center">
            <Link
              to="/"
              className="text-sm font-semibold text-gray-500 transition hover:text-blue-950"
            >
              ← Back to University Website
            </Link>
          </div>

        </div>
      </div>

    </div>
  );
}
