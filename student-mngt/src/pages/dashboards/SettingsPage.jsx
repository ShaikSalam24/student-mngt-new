import { useEffect, useState } from "react";
import { Camera, Save } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { apiFetch } from "../../services/api";

const initialProfile = {
  full_name: "",
  email: "",
  phone: "",
  date_of_birth: "",
  gender: "",
  address: "",
  city: "",
  state: "",
  postal_code: "",
};

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(initialProfile);
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    apiFetch("/auth/me/")
      .then((data) => {
        if (!active) {
          return;
        }

        const nextProfile = data?.user || {};
        setProfile({
          ...initialProfile,
          ...Object.fromEntries(
            Object.entries(nextProfile).filter(
              ([key]) => key in initialProfile,
            ),
          ),
        });
        setImagePreview(nextProfile.profile_image || "");
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load profile.");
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

  const handleChange = (event) => {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setProfileImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    const formData = new FormData();
    Object.entries(profile).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== "") {
        formData.append(key, value);
      }
    });

    if (profileImage) {
      formData.append("profile_image", profileImage);
    }

    try {
      const data = await apiFetch("/auth/me/", {
        method: "PATCH",
        body: formData,
      });
      const updatedUser = data.user;
      updateUser({
        ...user,
        ...updatedUser,
        fullName: updatedUser.full_name || updatedUser.fullName,
      });
      setProfile({
        ...initialProfile,
        ...Object.fromEntries(
          Object.entries(updatedUser).filter(
            ([key]) => key in initialProfile,
          ),
        ),
      });
      setImagePreview(updatedUser.profile_image || imagePreview);
      setSuccess("Your profile was updated.");
    } catch (requestError) {
      setError(requestError.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-8 text-slate-500 shadow-sm">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-amber-600">
          Account Settings
        </p>
        <h1 className="mt-2 text-3xl font-bold text-[#0B1F3A]">
          Profile & Details
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Update your personal information and profile image.
        </p>
      </div>

      {error && (
        <div className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-5 rounded-xl bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <div className="relative h-28 w-28 overflow-hidden rounded-full bg-slate-100">
            {imagePreview ? (
              <img
                src={imagePreview}
                alt="Profile"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-3xl font-bold text-slate-400">
                {profile.full_name?.charAt(0)?.toUpperCase() || "U"}
              </div>
            )}
          </div>
          <label className="cursor-pointer rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <Camera className="mr-2 inline" size={17} />
            Change profile image
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="space-y-2 text-sm font-semibold text-slate-700">
            Full Name
            <input
              name="full_name"
              value={profile.full_name}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
            />
          </label>
          <label className="space-y-2 text-sm font-semibold text-slate-700">
            Email
            <input
              name="email"
              type="email"
              value={profile.email}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
            />
          </label>
          <label className="space-y-2 text-sm font-semibold text-slate-700">
            Phone
            <input
              name="phone"
              value={profile.phone}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
            />
          </label>
          <label className="space-y-2 text-sm font-semibold text-slate-700">
            Date of Birth
            <input
              name="date_of_birth"
              type="date"
              value={profile.date_of_birth || ""}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
            />
          </label>
          <label className="space-y-2 text-sm font-semibold text-slate-700">
            Gender
            <select
              name="gender"
              value={profile.gender}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
            >
              <option value="">Select gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
              <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
            </select>
          </label>
          <label className="space-y-2 text-sm font-semibold text-slate-700">
            City
            <input
              name="city"
              value={profile.city}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
            />
          </label>
          <label className="space-y-2 text-sm font-semibold text-slate-700">
            State
            <input
              name="state"
              value={profile.state}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
            />
          </label>
          <label className="space-y-2 text-sm font-semibold text-slate-700">
            Postal Code
            <input
              name="postal_code"
              value={profile.postal_code}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
            />
          </label>
          <label className="space-y-2 text-sm font-semibold text-slate-700 sm:col-span-2">
            Address
            <textarea
              name="address"
              value={profile.address}
              onChange={handleChange}
              rows={3}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          <Save size={17} />
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}
