import { useEffect, useState } from "react";
import api from "../services/api";
import {
  DollarSign,
  ShoppingBag,
  Users,
  Utensils,
  ArrowUpRight,
  Clock,
  CheckCircle,
  ChefHat
} from "lucide-react";

import StatCard from "../components/StatCard";

function Dashboard() {
    const [stats, setStats] = useState({
  totalRevenue: 0,
  totalOrders: 0,
  totalCustomers: 0,
  totalMenuItems: 0,
  pendingOrders: 0,
  preparingOrders: 0,
  completedOrders: 0
});

const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

useEffect(() => {
  const fetchDashboardStats = async () => {
    try {
      const response = await api.get("/dashboard/stats");

      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load dashboard data"
      );
    } finally {
      setLoading(false);
    }
  };

  fetchDashboardStats();
}, []);
  return (
    <div className="p-8 space-y-8">

      {/* Page Heading */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Dashboard Overview
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Here's your restaurant performance overview.
          </p>
        </div>

        <div className="text-sm text-slate-500">
          <span className="font-medium text-emerald-600">●</span>
          {" "}Restaurant Active
        </div>
      </div>

      {loading && (
  <p className="text-sm text-slate-500">
    Loading dashboard data...
  </p>
)}

{error && (
  <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
    {error}
  </p>
)}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        
<StatCard
  title="Total Revenue"
  value={`₹${stats.totalRevenue.toLocaleString("en-IN")}`}
  subtitle="Paid completed orders"
  icon={DollarSign}
  color="bg-emerald-100 text-emerald-600"
/>

<StatCard
  title="Total Orders"
  value={stats.totalOrders}
  subtitle="Total orders received"
  icon={ShoppingBag}
  color="bg-blue-100 text-blue-600"
/>

<StatCard
  title="Total Customers"
  value={stats.totalCustomers}
  subtitle="Registered customers"
  icon={Users}
  color="bg-purple-100 text-purple-600"
/>

<StatCard
  title="Menu Items"
  value={stats.totalMenuItems}
  subtitle="Available menu items"
  icon={Utensils}
  color="bg-orange-100 text-orange-600"
/>

      </div>

      {/* Main Dashboard */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Recent Orders */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">

          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Recent Orders
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Latest restaurant orders
              </p>
            </div>

            <button className="text-sm text-emerald-600 font-semibold flex items-center gap-1">
              View All <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="text-center py-14 text-slate-400">
            <ShoppingBag size={42} className="mx-auto mb-3" />
            <p className="font-medium">No orders available yet</p>
            <p className="text-xs mt-1">
              New orders will appear here.
            </p>
          </div>

        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">

          <h2 className="text-lg font-bold text-slate-800 mb-6">
            Order Summary
          </h2>

          <div className="space-y-6">

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-yellow-100 text-yellow-600">
                  <Clock size={20} />
                </div>
                <span className="text-sm text-slate-600">Pending</span>
              </div>
              <strong>{stats.pendingOrders}</strong>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-blue-100 text-blue-600">
                  <ChefHat size={20} />
                </div>
                <span className="text-sm text-slate-600">Preparing</span>
              </div>
              <strong>{stats.preparingOrders}</strong>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-emerald-100 text-emerald-600">
                  <CheckCircle size={20} />
                </div>
                <span className="text-sm text-slate-600">Completed</span>
              </div>
              <strong>{stats.completedOrders}</strong>
            </div>

          </div>

        </div>

      </div>

      {/* Sales Analytics */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">

        <h2 className="text-lg font-bold text-slate-800">
          Sales Analytics
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Your restaurant sales performance will appear here.
        </p>

        <div className="h-48 flex flex-col items-center justify-center text-slate-400">
          <DollarSign size={40} className="mb-3" />
          <p className="text-sm">No sales data available yet</p>
        </div>

      </div>

    </div>
  );
}

export default Dashboard;
