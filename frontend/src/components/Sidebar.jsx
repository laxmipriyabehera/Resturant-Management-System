
import { NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  ShoppingBag,
  Utensils,
  Grid2X2,
  Users,
  Tags,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  Store
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Orders", path: "/orders", icon: ShoppingBag },
  { name: "Menu Management", path: "/menu", icon: Utensils },
  { name: "Tables", path: "/tables", icon: Grid2X2 },
  { name: "Customers", path: "/customers", icon: Users },
  { name: "Categories", path: "/categories", icon: Tags },
  { name: "Reports", path: "/reports", icon: ChartNoAxesCombined },
  { name: "Settings", path: "/settings", icon: Settings }
];

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <aside className="w-64 min-h-screen bg-slate-950 text-white flex flex-col px-5 py-6">

      {/* Logo */}
      <div className="flex items-center gap-3 mb-10">
        <div className="bg-emerald-500 p-3 rounded-xl">
          <Store size={24} />
        </div>

        <div>
          <h1 className="text-xl font-bold">RestoPro</h1>
          <p className="text-xs text-slate-400">
            Restaurant Management
          </p>
        </div>
      </div>

      {/* Navigation */}
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">
        Main Menu
      </p>

      <nav className="flex-1 space-y-2">

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/30"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              {item.name}
            </NavLink>
          );
        })}

      </nav>

      {/* Logout */}
      <div className="border-t border-slate-800 pt-5 mt-6">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-slate-400 hover:text-red-400 hover:bg-slate-800 transition"
        >
          <LogOut size={19} />
          Logout
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;
