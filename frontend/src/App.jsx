import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet
} from "react-router-dom";
import { useState } from "react";

import Login from "./pages/Login";
import Register from "./pages/Register";

import Dashboard from "./pages/Dashboard";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Menu from "./pages/Menu";
import Orders from "./pages/Orders";
import Customers from "./pages/Customers";
import Tables from "./pages/Tables";
import Reports from "./pages/Reports";
import Categories from "./pages/Categories";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import CustomerLogin from "./pages/CustomerLogin";
import CustomerDashboard from "./pages/CustomerDashboard";
import CustomerMenu from "./pages/CustomerMenu";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import CustomerProfile from "./pages/CustomerProfile";

// Protect dashboard routes
function ProtectedRoute() {
  const token = localStorage.getItem("token");

  return token ? <Outlet /> : <Navigate to="/login" replace />;
}

function CustomerProtectedRoute() {
  const token = localStorage.getItem("customerToken");

  return token ? <Outlet /> : <Navigate to="/customer-login" replace />;
}

// Dashboard layout
function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-slate-50 overflow-x-hidden">

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 min-w-0 w-full">

        <Header
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
        />

        <main className="w-full min-w-0 overflow-x-hidden">
          <Outlet />
        </main>

      </div>
    </div>
  );
}
function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/customer-login" element={<CustomerLogin />} />
        <Route element={<CustomerProtectedRoute />}>
      <Route
        path="/customer-dashboard"
        element={<CustomerDashboard />}
        />
      <Route
        path="/customer-menu"
        element={<CustomerMenu />}
      />
      <Route
        path="/cart"
        element={<Cart />}
      />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/my-orders" element={<MyOrders />} />
      <Route path="/customer-profile" element={<CustomerProfile />} />
      </Route>

        {/* Protected Admin Dashboard Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>

            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/tables" element={<Tables />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/profile" element={<Profile />} />

          </Route>
        </Route>

        {/* Default Route */}
        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;