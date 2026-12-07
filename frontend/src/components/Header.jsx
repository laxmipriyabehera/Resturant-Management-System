
import { Bell, Search, ChevronDown } from "lucide-react";

function Header() {
  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const initials = (user.name || "Admin")
    .charAt(0)
    .toUpperCase();

  return (
    <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between">

      {/* Welcome */}
      <div>
        <h2 className="text-xl font-bold text-slate-800">
          Welcome back, {user.name || "Admin"}!
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Here's what's happening in your restaurant today.
        </p>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-6">

        {/* Search */}
        <button className="text-slate-500 hover:text-emerald-600">
          <Search size={21} />
        </button>

        {/* Notifications */}
        <button className="relative text-slate-500 hover:text-emerald-600">
          <Bell size={21} />

          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* Profile */}
        <div className="flex items-center gap-3 cursor-pointer">

          <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
            {initials}
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
              {user.name || "Admin"}
            </p>

            <p className="text-xs text-slate-500 capitalize">
              {user.role || "Administrator"}
            </p>
          </div>

          <ChevronDown size={16} className="text-slate-400" />

        </div>

      </div>
    </header>
  );
}

export default Header;
