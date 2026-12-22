import { useEffect, useState } from "react";
import api from "../services/api";

function Settings() {
  const [settings, setSettings] = useState({
    restaurantName: "",
    address: "",
    phone: "",
    email: "",
    currency: "INR",
    taxPercentage: 5
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await api.get("/settings");

      if (response.data.success) {
        setSettings(response.data.settings);
      }
    } catch (error) {
      console.error("Fetch Settings Error:", error);
      alert("Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const response = await api.put("/settings", {
        ...settings,
        taxPercentage: Number(settings.taxPercentage)
      });

      if (response.data.success) {
        setSettings(response.data.settings);
        alert("Settings updated successfully!");
      }
    } catch (error) {
      console.error("Update Settings Error:", error);
      alert(error.response?.data?.message || "Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-6">Loading settings...</div>;
  }

  const inputClass =
    "w-full border border-gray-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Restaurant Settings
        </h1>
        <p className="text-gray-500 mt-1">
          Manage your restaurant information and preferences.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-sm border p-6 max-w-3xl"
      >
        <h2 className="text-lg font-semibold mb-5">
          General Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>
            <label className="block mb-2 font-medium">
              Restaurant Name
            </label>
            <input
              type="text"
              name="restaurantName"
              value={settings.restaurantName}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              value={settings.phone}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={settings.email}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Currency
            </label>
            <select
              name="currency"
              value={settings.currency}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Tax Percentage (GST %)
            </label>
            <input
              type="number"
              name="taxPercentage"
              min="0"
              max="100"
              value={settings.taxPercentage}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block mb-2 font-medium">
              Restaurant Address
            </label>
            <textarea
              name="address"
              rows="3"
              value={settings.address}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

        </div>

        <div className="mt-6">
          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Settings;