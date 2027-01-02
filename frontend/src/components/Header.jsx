import { useState, useEffect } from "react";

import {
  Bell,
  Search,
  ChevronDown,
  X,
  Menu
} from "lucide-react";

import api from "../services/api";
import { useNavigate } from "react-router-dom";

function Header({ onMenuClick }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");

  const navigate = useNavigate();

  const [searchResults, setSearchResults] = useState({
    menu: [],
    customers: [],
    orders: []
  });

  const [searchLoading, setSearchLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);

  // Fetch Notifications
  const fetchNotifications = async () => {
    try {
      setNotificationLoading(true);

      const res = await api.get("/notifications");

      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);

    } catch (error) {
      console.error("Notification Fetch Error:", error);
    } finally {
      setNotificationLoading(false);
    }
  };

  // Mark Single Notification as Read
  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);

      await fetchNotifications();

    } catch (error) {
      console.error("Mark Notification Read Error:", error);
    }
  };

  // Mark All Notifications as Read
  const markAllAsRead = async () => {
    try {
      await api.patch("/notifications/mark-all-read");

      await fetchNotifications();

    } catch (error) {
      console.error("Mark All Read Error:", error);
    }
  };

  // Clear All Notifications
  const clearAllNotifications = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to clear all notifications?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete("/notifications/clear");

      await fetchNotifications();

    } catch (error) {
      console.error("Clear Notifications Error:", error);
    }
  };

  // Auto Fetch Notifications
  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const initials = (user.name || "Admin")
    .charAt(0)
    .toUpperCase();

  // Search Functionality
  const handleSearch = async (value) => {
    setSearchText(value);

    if (!value.trim()) {
      setSearchResults({
        menu: [],
        customers: [],
        orders: []
      });

      return;
    }

    try {
      setSearchLoading(true);

      const [menuRes, customerRes, orderRes] = await Promise.all([
        api.get("/menu"),
        api.get(`/customers?search=${encodeURIComponent(value)}`),
        api.get("/orders")
      ]);

      const menuItems = menuRes.data.items || [];
      const customers = customerRes.data.customers || [];
      const orders = orderRes.data.orders || [];

      setSearchResults({
        menu: menuItems.filter((item) =>
          item.name?.toLowerCase().includes(value.toLowerCase())
        ),

        customers,

        orders: orders.filter(
          (order) =>
            order.orderNumber?.toLowerCase().includes(value.toLowerCase()) ||
            order.customer?.name?.toLowerCase().includes(value.toLowerCase())
        )
      });

    } catch (error) {
      console.error("Search Error:", error);
    } finally {
      setSearchLoading(false);
    }
  };

  return (
    <header className="min-h-20 bg-white border-b border-slate-200 px-3 sm:px-5 md:px-8 py-3 flex items-center justify-between gap-3">

      {/* Mobile Hamburger Button */}
      <button
        onClick={onMenuClick}
        className="md:hidden shrink-0 p-2 rounded-lg text-slate-600 hover:bg-emerald-50"
        aria-label="Open menu"
      >
        <Menu size={24} />
      </button>

      {/* Welcome Section */}
      <div className="flex-1 min-w-0">

        <h2 className="text-base sm:text-xl font-bold text-slate-800 truncate">
          Welcome back, {user.name || "Admin"}!
        </h2>

        <p className="hidden sm:block text-sm text-slate-500 mt-1">
          Here's what's happening in your restaurant today.
        </p>

      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3 sm:gap-6 shrink-0">

        {/* Search */}
        <div className="relative">

          <button
            onClick={() => {
              setSearchOpen(!searchOpen);
              setSearchText("");
            }}
            className="text-slate-500 hover:text-emerald-600"
            title="Search"
          >
            {searchOpen ? <X size={21} /> : <Search size={21} />}
          </button>

          {searchOpen && (
            <div className="absolute right-0 top-12 w-[min(20rem,calc(100vw-1.5rem))] bg-white border border-slate-200 rounded-xl shadow-xl p-4 z-50">

              <input
                type="text"
                placeholder="Search menu, customers, orders..."
                value={searchText}
                onChange={(e) => handleSearch(e.target.value)}
                autoFocus
                className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
              />

              {searchLoading && (
                <p className="text-sm text-slate-500 mt-3">
                  Searching...
                </p>
              )}

              {!searchLoading && searchText.trim() && (
                <div className="mt-3 max-h-80 overflow-y-auto">

                  {/* Menu Results */}
                  {searchResults.menu.length > 0 && (
                    <div className="mb-3">

                      <h4 className="text-xs font-bold text-emerald-600 mb-2">
                        MENU ITEMS
                      </h4>

                      {searchResults.menu.map((item) => (
                        <button
                          key={item._id}
                          onClick={() => {
                            navigate("/menu");
                            setSearchOpen(false);
                          }}
                          className="w-full text-left p-2 hover:bg-slate-100 rounded-lg"
                        >
                          <p className="text-sm font-medium">
                            {item.name}
                          </p>

                          <p className="text-xs text-slate-500">
                            ₹{item.price}
                          </p>
                        </button>
                      ))}

                    </div>
                  )}

                  {/* Customer Results */}
                  {searchResults.customers.length > 0 && (
                    <div className="mb-3">

                      <h4 className="text-xs font-bold text-emerald-600 mb-2">
                        CUSTOMERS
                      </h4>

                      {searchResults.customers.map((customer) => (
                        <button
                          key={customer._id}
                          onClick={() => {
                            navigate("/customers");
                            setSearchOpen(false);
                          }}
                          className="w-full text-left p-2 hover:bg-slate-100 rounded-lg"
                        >
                          <p className="text-sm font-medium">
                            {customer.name}
                          </p>

                          <p className="text-xs text-slate-500">
                            {customer.email || customer.phone}
                          </p>
                        </button>
                      ))}

                    </div>
                  )}

                  {/* Order Results */}
                  {searchResults.orders.length > 0 && (
                    <div className="mb-3">

                      <h4 className="text-xs font-bold text-emerald-600 mb-2">
                        ORDERS
                      </h4>

                      {searchResults.orders.map((order) => (
                        <button
                          key={order._id}
                          onClick={() => {
                            navigate("/orders");
                            setSearchOpen(false);
                          }}
                          className="w-full text-left p-2 hover:bg-slate-100 rounded-lg"
                        >
                          <p className="text-sm font-medium">
                            {order.orderNumber}
                          </p>

                          <p className="text-xs text-slate-500">
                            {order.customer?.name || "Customer"} — ₹
                            {order.total}
                          </p>
                        </button>
                      ))}

                    </div>
                  )}

                  {/* No Results */}
                  {!searchResults.menu.length &&
                    !searchResults.customers.length &&
                    !searchResults.orders.length && (
                      <p className="text-sm text-slate-500 text-center py-3">
                        No results found.
                      </p>
                    )}

                </div>
              )}

              <p className="text-xs text-slate-400 mt-3">
                Search across your restaurant management system.
              </p>

            </div>
          )}

        </div>

        {/* Notifications */}
        <div className="relative">

          <button
            onClick={() => {
              setNotificationOpen(!notificationOpen);

              if (!notificationOpen) {
                fetchNotifications();
              }
            }}
            className="relative text-slate-500 hover:text-emerald-600"
            title="Notifications"
          >
            <Bell size={21} />

            {unreadCount > 0 && (
              <span className="absolute -top-2 -right-2 min-w-5 h-5 px-1 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}

          </button>

          {notificationOpen && (
            <div className="absolute right-0 top-12 w-[min(20rem,calc(100vw-1.5rem))] sm:w-96 bg-white border border-slate-200 rounded-xl shadow-xl z-50">

              {/* Notification Header */}
              <div className="flex items-center justify-between p-4 border-b">

                <div>
                  <h3 className="font-bold text-slate-800">
                    Notifications
                  </h3>

                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-emerald-600 font-semibold mt-1 hover:underline"
                    >
                      Mark all as read
                    </button>
                  )}

                  <p className="text-xs text-slate-500">
                    {unreadCount} unread notifications
                  </p>
                </div>

                <button
                  onClick={() => setNotificationOpen(false)}
                  className="text-slate-400 hover:text-red-500"
                >
                  <X size={18} />
                </button>

              </div>

              {/* Clear All */}
              {notifications.length > 0 && (
                <div className="flex justify-end px-4 py-2 border-b">

                  <button
                    onClick={clearAllNotifications}
                    className="text-xs text-red-500 font-semibold hover:underline"
                  >
                    Clear All
                  </button>

                </div>
              )}

              {/* Notification List */}
              <div className="max-h-96 overflow-y-auto">

                {notificationLoading ? (

                  <p className="text-center text-sm text-slate-500 py-8">
                    Loading notifications...
                  </p>

                ) : notifications.length === 0 ? (

                  <p className="text-center text-sm text-slate-500 py-8">
                    No notifications found.
                  </p>

                ) : (

                  notifications.map((notification) => (
                    <div
                      key={notification._id}
                      className={`p-4 border-b hover:bg-slate-50 ${
                        !notification.isRead ? "bg-emerald-50/50" : ""
                      }`}
                    >

                      <div className="flex justify-between gap-2">

                        <h4 className="text-sm font-semibold text-slate-800">
                          {notification.title}
                        </h4>

                        {!notification.isRead && (
                          <span className="w-2 h-2 bg-emerald-500 rounded-full mt-1 shrink-0" />
                        )}

                      </div>

                      <p className="text-xs text-slate-600 mt-1">
                        {notification.message}
                      </p>

                      <p className="text-xs text-slate-400 mt-2">
                        {new Date(notification.createdAt).toLocaleString()}
                      </p>

                      {!notification.isRead && (
                        <button
                          onClick={() => markAsRead(notification._id)}
                          className="text-xs text-emerald-600 font-semibold mt-2 hover:underline"
                        >
                          Mark as Read
                        </button>
                      )}

                    </div>
                  ))

                )}

              </div>

            </div>
          )}

        </div>

        {/* Profile */}
        <div className="flex items-center gap-2 sm:gap-3 cursor-pointer">

          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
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

          <ChevronDown
            size={16}
            className="hidden sm:block text-slate-400"
          />

        </div>

      </div>

    </header>
  );
}

export default Header;