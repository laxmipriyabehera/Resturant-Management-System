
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
  Store,
  ChevronRight,
  UserRound
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Orders", path: "/orders", icon: ShoppingBag },
  { name: "Menu Management", path: "/menu", icon: Utensils },
  { name: "Tables", path: "/tables", icon: Grid2X2 },
  { name: "Customers", path: "/customers", icon: Users },
  { name: "Categories", path: "/categories", icon: Tags },
  { name: "Reports", path: "/reports", icon: ChartNoAxesCombined },
  { name: "Settings", path: "/settings", icon: Settings },
  { name: "Profile", path: "/profile", icon: UserRound }
];

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <aside className="w-64 min-h-screen bg-white border-r border-emerald-100 flex flex-col px-5 py-6 shadow-sm">

      {/* Logo */}
      <div className="flex items-center gap-3 mb-10 px-1">
        <div className="bg-emerald-600 p-3 rounded-2xl text-white shadow-lg shadow-emerald-200">
          <Store size={25} />
        </div>

        <div>
          <h1 className="text-xl font-extrabold text-emerald-800 tracking-tight">
            RestoPro
          </h1>
          <p className="text-[11px] font-medium text-slate-400 tracking-wide">
            RESTAURANT MANAGEMENT
          </p>
        </div>
      </div>

      {/* Section Heading */}
      <div className="mb-4 px-3">
        <p className="text-[11px] font-bold uppercase tracking-[2px] text-slate-400">
          Main Menu
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5">

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              className={({ isActive }) =>
                `group flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-200"
                    : "text-slate-500 hover:bg-emerald-50 hover:text-emerald-700"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <Icon
                      size={19}
                      strokeWidth={isActive ? 2.5 : 2}
                    />
                    <span>{item.name}</span>
                  </div>

                  {isActive && (
                    <ChevronRight size={17} />
                  )}
                </>
              )}
            </NavLink>
          );
        })}

      </nav>

      {/* Bottom Profile Card */}
      <div className="mt-6 mb-5 p-3 rounded-2xl bg-emerald-50 border border-emerald-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
            RP
          </div>

          <div>
            <p className="text-sm font-bold text-slate-800">
              RestoPro Admin
            </p>
            <p className="text-xs text-slate-500">
              Administrator
            </p>
          </div>
        </div>
      </div>

      {/* Logout */}
      <div className="border-t border-slate-100 pt-4">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3.5 w-full rounded-xl text-sm font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all duration-200"
        >
          <LogOut size={19} />
          Logout
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;
