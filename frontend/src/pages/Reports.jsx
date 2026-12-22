import { useEffect, useState } from "react";
import { IndianRupee, ShoppingBag, Utensils } from "lucide-react";
import api from "../services/api";

function Reports() {
  const [report, setReport] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalItemsSold: 0
  });

  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await api.get("/reports/sales");

        if (response.data.success) {
          setReport(response.data.report);
        }
      } catch (error) {
        console.error("Reports Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, []);

  const handleFilter = async () => {
  try {
    setLoading(true);

    const response = await api.get("/reports/sales", {
      params: {
        startDate,
        endDate
      }
    });

    if (response.data.success) {
      setReport(response.data.report);
    }
  } catch (error) {
    console.error("Report Filter Error:", error);
    alert("Failed to filter reports");
  } finally {
    setLoading(false);
  }
};

  const cards = [
    {
      title: "Total Revenue",
      value: `₹${report.totalRevenue}`,
      icon: IndianRupee,
      color: "bg-green-100 text-green-600"
    },
    {
      title: "Total Orders",
      value: report.totalOrders,
      icon: ShoppingBag,
      color: "bg-blue-100 text-blue-600"
    },
    {
      title: "Items Sold",
      value: report.totalItemsSold,
      icon: Utensils,
      color: "bg-orange-100 text-orange-600"
    }
  ];

  if (loading) {
    return <p className="p-6">Loading reports...</p>;
  }

  const handleExportCSV = () => {
  const rows = [
    ["RestoPro Sales Report"],
    ["Start Date", startDate || "All Time"],
    ["End Date", endDate || "All Time"],
    [],
    ["Metric", "Value"],
    ["Total Revenue", report.totalRevenue],
    ["Total Orders", report.totalOrders],
    ["Items Sold", report.totalItemsSold]
  ];

  const csvContent = rows
    .map(row =>
      row
        .map(value => `"${String(value ?? "").replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `restopro-sales-report-${new Date().toISOString().slice(0, 10)}.csv`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
};

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">
          Sales Reports
        </h1>
        <p className="text-slate-500 mt-1">
          Restaurant sales and performance overview
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 mb-6">
  <h2 className="font-semibold text-slate-800 mb-4">
    Filter Sales Report
  </h2>

  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    <div>
      <label className="block text-sm text-slate-600 mb-2">
        Start Date
      </label>

      <input
        type="date"
        value={startDate}
        onChange={(e) => setStartDate(e.target.value)}
        className="w-full border border-slate-200 rounded-lg p-3"
      />
    </div>

    <div>
      <label className="block text-sm text-slate-600 mb-2">
        End Date
      </label>

      <input
        type="date"
        value={endDate}
        onChange={(e) => setEndDate(e.target.value)}
        min={startDate || undefined}
        className="w-full border border-slate-200 rounded-lg p-3"
      />
    </div>

    <div className="flex items-end gap-2">
      <button
         onClick={handleExportCSV}
         className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg">
         Export CSV
     </button> 
      <button
        onClick={handleFilter}
        className="flex-1 bg-orange-500 text-white rounded-lg p-3 hover:bg-orange-600"
      >
        Apply Filter
      </button>

        <button
            onClick={() => {
                setStartDate("");
                setEndDate("");
                fetchReport();
            }}
            className="flex-1 bg-slate-100 text-slate-700 rounded-1g p-3 hover:bg-slate-200">
            Reset
            </button>
    </div>
  </div>
</div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="bg-white rounded-xl border border-slate-100 shadow-sm p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    {card.title}
                  </p>

                  <h2 className="text-2xl font-bold text-slate-800 mt-2">
                    {card.value}
                  </h2>
                </div>

                <div className={`p-3 rounded-xl ${card.color}`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Reports;