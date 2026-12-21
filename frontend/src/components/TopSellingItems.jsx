import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import api from "../services/api";

function TopSellingItems() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopItems = async () => {
      try {
        const response = await api.get(
          "/dashboard/top-selling-items"
        );

        if (response.data.success) {
          setItems(response.data.items);
        }
      } catch (error) {
        console.error("Top Selling Items Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTopItems();
  }, []);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-amber-100 rounded-lg">
          <Trophy className="text-amber-600" size={22} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Top Selling Items
          </h2>
          <p className="text-sm text-slate-500">
            Best performing menu items
          </p>
        </div>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading items...</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-slate-500">
          No completed and paid orders available yet.
        </p>
      ) : (
        <div className="space-y-4">
          {items.map((item, index) => (
            <div
              key={item.name}
              className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0"
            >
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-semibold text-slate-600">
                  {index + 1}
                </span>

                <div>
                  <p className="font-medium text-slate-800">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.totalQuantity} sold
                  </p>
                </div>
              </div>

              <p className="font-semibold text-slate-800">
                ₹{item.totalRevenue}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TopSellingItems;