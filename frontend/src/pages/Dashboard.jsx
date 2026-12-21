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
import { Eye } from "lucide-react";
import SalesChart from "../components/SalesChart";
import TopSellingItems from "../components/TopSellingItems";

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
const [recentOrders, setRecentOrders] = useState([]);
const [salesData, setSalesData] = useState([]);
const [salesPeriod, setSalesPeriod] = useState("week");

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

const fetchRecentOrders = async () => {
  try {
    const response = await api.get("/orders");

    const orders = response.data.orders || [];

    setRecentOrders(orders.slice(0, 5));
  } catch (err) {
    console.error("Recent orders error:", err);
  }
};

fetchRecentOrders();

const fetchSalesAnalytics = async () => {
  try {
    const response = await api.get("/dashboard/sales-analytics");

    if (response.data.success) {
      setSalesData(response.data.sales);
    }
  } catch (err) {
    console.error("Sales Analytics Error:", err);
  }
};
fetchSalesAnalytics();
}, []);

useEffect(() => {
  const fetchSalesAnalytics = async () => {
    try {
      const response = await api.get(
        `/dashboard/sales-analytics?period=${salesPeriod}`
      );

      if (response.data.success) {
        setSalesData(response.data.sales);
      }
    } catch (err) {
      console.error("Sales Analytics Error:", err);
    }
  };

  fetchSalesAnalytics();
}, [salesPeriod]);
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
        <div className="mt-6">
        <TopSellingItems />
       </div>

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

    <button
      onClick={() => window.location.href = "/orders"}
      className="text-sm text-emerald-600 font-semibold flex items-center gap-1"
    >
      View All <ArrowUpRight size={16} />
    </button>
  </div>

  {recentOrders.length === 0 ? (
    <div className="text-center py-14 text-slate-400">
      <ShoppingBag size={42} className="mx-auto mb-3" />
      <p className="font-medium">No orders available yet</p>
      <p className="text-xs mt-1">
        New orders will appear here.
      </p>
    </div>
  ) : (
    <div className="overflow-x-auto">
      <table className="w-full text-left">

        <thead>
          <tr className="text-xs text-slate-400 border-b">
            <th className="py-3">ORDER</th>
            <th className="py-3">CUSTOMER</th>
            <th className="py-3">AMOUNT</th>
            <th className="py-3">STATUS</th>
          </tr>
        </thead>

        <tbody>
          {recentOrders.map((order) => (
            <tr key={order._id} className="border-b last:border-0">

              <td className="py-4 font-semibold text-slate-700">
                {order.orderNumber || "Order"}
              </td>

              <td className="py-4 text-sm text-slate-600">
                {typeof order.customer === "object"
                  ? order.customer?.name || "Guest"
                  : "Guest"}
              </td>

              <td className="py-4 font-semibold text-slate-700">
                ₹{Number(
                  order.totalAmount ??
                  order.total ??
                  order.subtotal ??
                  0
                ).toLocaleString("en-IN")}
              </td>

              <td className="py-4">
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 capitalize">
                  {order.orderStatus || order.status || "Pending"}
                </span>
              </td>

            </tr>
          ))}
        </tbody>

      </table>
    </div>
  )}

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
      <SalesChart
  data={salesData}
  period={salesPeriod}
  setPeriod={setSalesPeriod}
/>
    </div>
  );
}

export default Dashboard;
