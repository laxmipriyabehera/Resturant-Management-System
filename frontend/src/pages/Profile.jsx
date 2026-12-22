import { useEffect, useState } from "react";
import api from "../services/api";
import {
  UserRound,
  Mail,
  ShieldCheck,
  LockKeyhole,
  Camera,
  Save,
  KeyRound,
  Eye,
  EyeOff
} from "lucide-react";

function Profile() {
  const [user, setUser] = useState({
    name: "",
    email: "",
    role: ""
  });

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: ""
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get("/auth/me");

      if (response.data.success) {
        setUser(response.data.user);
      }
    } catch (error) {
      console.error("Profile Error:", error);
      alert("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (e) => {
    setUser({
      ...user,
      [e.target.name]: e.target.value
    });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const response = await api.put("/auth/profile", {
        name: user.name,
        email: user.email
      });

      if (response.data.success) {
        setUser({
          ...user,
          ...response.data.user
        });

        const storedUser = JSON.parse(
          localStorage.getItem("user") || "{}"
        );

        localStorage.setItem(
          "user",
          JSON.stringify({
            ...storedUser,
            ...response.data.user
          })
        );

        alert("Profile updated successfully!");
      }
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Failed to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = (e) => {
    setPassword({
      ...password,
      [e.target.name]: e.target.value
    });
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (password.newPassword !== confirmPassword) {
  alert("New password and confirm password do not match!");
  return;
}

    try {
      setChangingPassword(true);

      const response = await api.put(
        "/auth/change-password",
        password
      );

      if (response.data.success) {
        alert("Password changed successfully!");

        setPassword({
          currentPassword: "",
          newPassword: ""
        });

       setConfirmPassword("");
       setShowCurrentPassword(false);
       setShowNewPassword(false);
       setShowConfirmPassword(false); 

      }
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Failed to change password"
      );
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return <div className="p-6">Loading profile...</div>;
  }

  const inputClass =
  "w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all";

  return (
  <div className="p-6 lg:p-8 bg-slate-50 min-h-screen">

    {/* Page Heading */}
    <div className="mb-8">
      <h1 className="text-3xl font-extrabold text-slate-800">
        My Profile
      </h1>

      <p className="text-slate-500 mt-2">
        Manage your personal information and account security.
      </p>
    </div>

    {/* Profile Header */}
    <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-6 mb-8">
      <div className="flex flex-col sm:flex-row items-center gap-5">

        <div className="relative">
          <div className="w-24 h-24 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-200">
            <UserRound size={45} />
          </div>

          <div className="absolute -bottom-2 -right-2 bg-white rounded-full p-2 shadow">
            <ShieldCheck size={20} className="text-emerald-600" />
          </div>
        </div>

        <div className="text-center sm:text-left">
          <h2 className="text-2xl font-bold text-slate-800">
            {user.name || "Admin User"}
          </h2>

          <p className="text-slate-500 mt-1">
            {user.email}
          </p>

          <span className="inline-block mt-3 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase">
            {user.role || "Administrator"}
          </span>
        </div>

      </div>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">


        {/* Profile Information */}
        <form
          onSubmit={handleProfileSubmit}
          className="bg-white border border-emerald-100 rounded-2xl shadow-sm p-7 hover:shadow-md transition-shadow"
        >
          <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-3">
  <UserRound className="text-emerald-600" size={23} />
  Personal Information
</h2>

          <div className="space-y-4">
            <div>
              <label className="block mb-2 font-medium">
                Full Name
              </label>

              <input
                type="text"
                name="name"
                value={user.name || ""}
                onChange={handleProfileChange}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={user.email || ""}
                onChange={handleProfileChange}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Role
              </label>

              <input
                type="text"
                value={user.role || ""}
                className={inputClass + " bg-gray-100"}
                disabled
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-6 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-semibold shadow-md shadow-emerald-100 transition-all disabled:opacity-50"
          >
            <>
          <Save size={18} />
          {saving ? "Saving..." : "Update Profile"}
           </>
          </button>
        </form>

        {/* Change Password */}
<form
  onSubmit={handlePasswordSubmit}
  className="bg-white border border-emerald-100 rounded-2xl shadow-sm p-7 hover:shadow-md transition-shadow"
>
  <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-3">
    <LockKeyhole className="text-emerald-600" size={23} />
    Change Password
  </h2>

  <div className="space-y-4">

    {/* Current Password */}
    <div>
      <label className="block mb-2 font-medium">
        Current Password
      </label>

      <div className="relative">
        <input
          type={showCurrentPassword ? "text" : "password"}
          name="currentPassword"
          value={password.currentPassword}
          onChange={handlePasswordChange}
          placeholder="Enter your current password"
          className={inputClass + " pr-12"}
          required
        />

        <button
          type="button"
          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-emerald-600"
        >
          {showCurrentPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
    </div>

    {/* New Password */}
    <div>
      <label className="block mb-2 font-medium">
        New Password
      </label>

      <div className="relative">
        <input
          type={showNewPassword ? "text" : "password"}
          name="newPassword"
          value={password.newPassword}
          onChange={handlePasswordChange}
          placeholder="Enter your new password (min 8 characters)"
          className={inputClass + " pr-12"}
          minLength={8}
          required
        />

        <button
          type="button"
          onClick={() => setShowNewPassword(!showNewPassword)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-emerald-600"
        >
          {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
    </div>

    {/* Confirm New Password */}
    <div>
        <label className= "block mb-2 font-medium">Confirm New Password</label>
        <div className="relative">
            <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your new password"
                className={inputClass + " pr-12"}
                required
            />
            <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-emerald-600"
            >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
        </div>
    </div>

  </div>

  <button
    type="submit"
    disabled={changingPassword}
    className="mt-6 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-semibold shadow-md shadow-emerald-100 transition-all disabled:opacity-50"
  >
    <KeyRound size={18} />
    {changingPassword ? "Updating..." : "Change Password"}
  </button>
</form>

      </div>
    </div>
  );
}

export default Profile;