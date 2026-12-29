import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, ArrowLeft, Save } from "lucide-react";
import api from "../services/api";

function CustomerProfile() {
  const navigate = useNavigate();

  const customer = JSON.parse(
    localStorage.getItem("customerUser") || "{}"
  );

  const [name, setName] = useState(customer.name || "");
  const [email, setEmail] = useState(customer.email || "");
  const [phone, setPhone] = useState(customer.phone || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const response = await api.put(
        "/auth/profile",
        { name, email, phone },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("customerToken")}`
          }
        }
      );

      if (response.data.success) {
        const updatedCustomer = {
          ...customer,
          ...response.data.user,
          name,
          email,
          phone
        };

        localStorage.setItem(
          "customerUser",
          JSON.stringify(updatedCustomer)
        );

        setMessage("Profile updated successfully!");
      }
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Profile update failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:p-6 md:p-10">

      <div className="max-w-2xl mx-auto">

        {/* Back Button */}
        <button
          onClick={() => navigate("/customer-dashboard")}
          className="flex items-center gap-2 text-emerald-700 mb-5 sm:mb-6 text-sm sm:text-base"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        {/* Profile Card */}
        <div className="bg-white rounded-xl shadow-sm p-5 sm:p-8">

          {/* Heading */}
          <div className="flex items-center gap-3 mb-7 sm:mb-8">

            <User
              size={32}
              className="text-emerald-600 shrink-0 sm:w-9 sm:h-9"
            />

            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                My Profile
              </h1>

              <p className="text-slate-500 text-sm sm:text-base">
                Manage your personal information.
              </p>
            </div>

          </div>

          {/* Message */}
          {message && (
            <div className="bg-emerald-100 text-emerald-700 p-3 rounded-lg mb-5 text-sm sm:text-base break-words">
              {message}
            </div>
          )}

          {/* Profile Form */}
          <form onSubmit={handleUpdate} className="space-y-5">

            <div>
              <label className="block font-medium mb-2 text-sm sm:text-base">
                Full Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-emerald-500 text-sm sm:text-base"
              />
            </div>

            <div>
              <label className="block font-medium mb-2 text-sm sm:text-base">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-emerald-500 text-sm sm:text-base"
              />
            </div>

            <div>
              <label className="block font-medium mb-2 text-sm sm:text-base">
                Phone Number
              </label>

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-emerald-500 text-sm sm:text-base"
              />
            </div>

            {/* Update Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition text-sm sm:text-base"
            >
              <Save size={18} />
              {loading ? "Saving..." : "Update Profile"}
            </button>

          </form>

        </div>
      </div>
    </div>
  );
}

export default CustomerProfile;