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