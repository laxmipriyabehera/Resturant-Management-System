import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

function SalesChart({
  data = [],
  period,
  setPeriod
}) {
  const days = period === "month" ? 30 : 7;

  const chartData = Array.from({ length: days }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (days - 1 - index));

    const dateKey = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")
    ].join("-");

    const dayData = data.find(item => item._id === dateKey);

    return {
      day: period === "month"
        ? date.getDate().toString()
        : date.toLocaleDateString("en-US", {
            weekday: "short"
          }),
      revenue: dayData?.revenue || 0
    };
  });

  const totalSales = chartData.reduce(
  (sum, item) => sum + item.revenue,
  0
);

const totalOrders = data.reduce(
  (sum, item) => sum + (item.orders || 0),
  0
);

const averageRevenue = totalSales / days;

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">

      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Sales Analytics
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Revenue performance overview
          </p>
        </div>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="border border-slate-200 rounded-lg px-4 py-2 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="week">Last 7 Days</option>
          <option value="month">Last 30 Days</option>
        </select>
      </div>

      
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

  {/* Total Sales */}
  <div className="bg-emerald-50 p-4 rounded-xl">
    <p className="text-sm text-slate-500">
      Total Sales
    </p>
    <h3 className="text-2xl font-bold text-emerald-700 mt-2">
      ₹{totalSales.toLocaleString("en-IN", {
        maximumFractionDigits: 2
      })}
    </h3>
  </div>

  {/* Total Orders */}
  <div className="bg-blue-50 p-4 rounded-xl">
    <p className="text-sm text-slate-500">
      Total Orders
    </p>
    <h3 className="text-2xl font-bold text-blue-700 mt-2">
      {totalOrders}
    </h3>
  </div>

  {/* Average Revenue */}
  <div className="bg-purple-50 p-4 rounded-xl">
    <p className="text-sm text-slate-500">
      Average Daily Revenue
    </p>
    <h3 className="text-2xl font-bold text-purple-700 mt-2">
      ₹{averageRevenue.toLocaleString("en-IN", {
        maximumFractionDigits: 2
      })}
    </h3>
  </div>

</div>

      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e2e8f0"
            />

            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => `₹${value}`}
            />

            <Tooltip
              formatter={(value) => [
                `₹${value}`,
                "Revenue"
              ]}
            />

            <Bar
              dataKey="revenue"
              fill="#10b981"
              radius={[6, 6, 0, 0]}
              maxBarSize={45}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}

export default SalesChart;