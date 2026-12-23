import { useNavigate } from "react-router-dom";
import { Utensils, ShoppingBag, User, LogOut } from "lucide-react";

function CustomerDashboard() {
  const navigate = useNavigate();

  const customer = JSON.parse(localStorage.getItem("customerUser") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("customerToken");
    localStorage.removeItem("customerUser");
    navigate("/customer-login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-emerald-700 flex items-center gap-2">
          <Utensils />
          RestoPro
        </h1>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
        >
          <LogOut size={18} />
          Logout
        </button>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <h2 className="text-3xl font-bold text-slate-800">
          Welcome, {customer.name || "Customer"}!
        </h2>

        <p className="text-slate-500 mt-2">
          Welcome to your RestoPro customer dashboard.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
          <div
            onClick={() => navigate("/customer-menu")}
            className="bg-white p-6 rounded-xl shadow-sm cursor-pointer hover:shadow-lg transition"
          >
            <Utensils className="text-emerald-600 mb-4" size={32} />
            <h3 className="text-xl font-semibold">Explore Menu</h3>
            <p className="text-slate-500 mt-2">
              Explore our delicious food menu.
            </p>
            <button className="mt-4 text-emerald-700 font-semibold">
              Explore Now →
            </button>
          </div>

          <div
            onClick={() => navigate("/my-orders")}
            className="bg-white p-6 rounded-xl shadow-sm cursor-pointer hover:shadow-lg transition"
          >
            <ShoppingBag className="text-emerald-600 mb-4" size={32} />
            <h3 className="text-xl font-semibold">My Orders</h3>
            <p className="text-slate-500 mt-2">
              View your order history and status.
            </p>
            <button className="mt-4 text-emerald-700 font-semibold">
              View Orders →
            </button>
          </div>

          <div
            onClick={() => navigate("/customer-profile")}
            className="bg-white p-6 rounded-xl shadow-sm cursor-pointer hover:shadow-lg transition"
          >
            <User className="text-emerald-600 mb-4" size={32} />

            <h3 className="text-xl font-semibold">My Profile</h3>

            <p className="text-slate-500 mt-2">
              Manage your customer information.
            </p>

            <button className="mt-4 text-emerald-700 font-semibold">
              View Profile →
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default CustomerDashboard;
