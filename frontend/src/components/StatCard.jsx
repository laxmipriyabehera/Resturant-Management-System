
import { TrendingUp } from "lucide-react";

function StatCard({ title, value, subtitle, icon: Icon, color, trend }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition">

      <div className="flex items-start justify-between">

        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="text-3xl font-bold text-slate-800 mt-3">
            {value}
          </h3>

          <div className="flex items-center gap-2 mt-3">
            <TrendingUp size={15} className="text-emerald-500" />

            <span className="text-xs text-slate-500">
              {subtitle}
            </span>
          </div>
        </div>

        <div className={`p-4 rounded-xl ${color}`}>
          <Icon size={25} />
        </div>

      </div>

    </div>
  );
}

export default StatCard;
