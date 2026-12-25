import { useEffect, useState } from "react";
import {
  Search,
  ShoppingBag,
  Clock,
  CheckCircle,
  ChefHat,
  Eye,
  X,
} from "lucide-react";
import api from "../services/api";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/orders");

      setOrders(response.data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (id, orderStatus) => {
    try {
      await api.patch(`/orders/${id}/status`, {
        orderStatus,
      });

      await fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update order status");
    }
  };

  const updatePayment = async (id, paymentMethod) => {
    try {
      const response = await api.patch(`/orders/${id}/payment`, {
        paymentMethod,
      });

      alert(response.data.message);

      await fetchOrders();

      if (selectedOrder?._id === id) {
        const updatedOrder = await api.get(`/orders/${id}`);
        setSelectedOrder(updatedOrder.data.order);
      }
    } catch (err) {
      alert(err.response?.data?.message || "Payment update failed");
    }
  };

  const refundPayment = async (id) => {
    const confirmRefund = window.confirm(
      "Are you sure you want to refund this payment?",
    );

    if (!confirmRefund) return;

    try {
      const response = await api.patch(`/orders/${id}/refund`);

      alert(response.data.message);

      await fetchOrders();

      if (selectedOrder?._id === id) {
        const updatedOrder = await api.get(`/orders/${id}`);
        setSelectedOrder(updatedOrder.data.order);
      }
    } catch (err) {
      alert(err.response?.data?.message || "Refund failed");
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch = order.orderNumber
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter = 
    filter === "all" ||
    (filter === "refunded"
      ? order.paymentStatus === "refunded"
      : order.orderStatus === filter);

    return matchesSearch && matchesFilter;
  });

  const statusColors = {
    pending: "bg-yellow-100 text-yellow-700",
    confirmed: "bg-blue-100 text-blue-700",
    preparing: "bg-orange-100 text-orange-700",
    ready: "bg-purple-100 text-purple-700",
    served: "bg-cyan-100 text-cyan-700",
    completed: "bg-emerald-100 text-emerald-700",
    cancelled: "bg-red-100 text-red-700",
  };

  const viewOrderDetails = async (id) => {
    try {
      setDetailsLoading(true);

      const response = await api.get(`/orders/${id}`);

      setSelectedOrder(response.data.order);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to fetch order details");
    } finally {
      setDetailsLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-7">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Orders Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage restaurant orders.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          className="bg-emerald-600 text-white px-5 py-3 rounded-xl"
        >
          Refresh Orders
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        {[
          {
            title: "Total Orders",
            value: orders.length,
            icon: ShoppingBag,
          },
          {
            title: "Pending",
            value: orders.filter((o) => o.orderStatus === "pending").length,
            icon: Clock,
          },
          {
            title: "Preparing",
            value: orders.filter((o) => o.orderStatus === "preparing").length,
            icon: ChefHat,
          },
          {
            title: "Completed",
            value: orders.filter((o) => o.orderStatus === "completed").length,
            icon: CheckCircle,
          },
        ].map((stat) => (
          <div key={stat.title} className="bg-white p-5 rounded-2xl border">
            <div className="flex justify-between">
              <p className="text-sm text-slate-500">{stat.title}</p>
              <stat.icon className="text-emerald-600" size={21} />
            </div>
            <h2 className="text-3xl font-bold mt-3">{stat.value}</h2>
          </div>
        ))}

        {/* Payment Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white p-5 rounded-2xl border">
            <p className="text-sm text-slate-500">Paid Orders</p>
            <h2 className="text-3xl font-bold text-emerald-600 mt-2">
              {orders.filter((o) => o.paymentStatus === "paid").length}
            </h2>
          </div>

          <div className="bg-white p-5 rounded-2xl border">
            <p className="text-sm text-slate-500">Pending Payments</p>
            <h2 className="text-3xl font-bold text-yellow-600 mt-2">
              {orders.filter((o) => o.paymentStatus === "pending").length}
            </h2>
          </div>

          <div className="bg-white p-5 rounded-2xl border">
            <p className="text-sm text-slate-500">Refunded Orders</p>
            <h2 className="text-3xl font-bold text-red-600 mt-2">
              {orders.filter((o) => o.paymentStatus === "refunded").length}
            </h2>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border p-5 flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-52">
          <Search
            className="absolute left-4 top-3.5 text-slate-400"
            size={19}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order number..."
            className="w-full border rounded-xl pl-11 pr-4 py-3"
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border rounded-xl px-4 py-3"
        >
          <option value="all">All Orders</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="preparing">Preparing</option>
          <option value="ready">Ready</option>
          <option value="served">Served</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded Orders</option>
        </select>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl">{error}</div>
      )}

      <div className="bg-white rounded-2xl border overflow-hidden">
        <div className="p-5 border-b">
          <h2 className="text-lg font-bold">All Orders</h2>
        </div>

        {loading ? (
          <p className="p-10 text-center">Loading orders...</p>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <ShoppingBag size={40} className="mx-auto mb-3" />
            No orders found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-sm">
                <tr>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Order Type</th>
                  <th className="p-4">Items</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Payment Status</th>
                  <th className="p-4">Refund</th>
                  <th className="p-4">Payment Method</th>
                  <th className="p-4">Order Status</th>
                  <th className="p-4">Update Status</th>
                  <th className="p-4">Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order._id} className="border-t">
                    <td className="p-4 font-semibold">{order.orderNumber}</td>

                    <td className="p-4 capitalize">{order.orderType}</td>

                    <td className="p-4">{order.items.length} items</td>

                    <td className="p-4 font-semibold">₹{order.total}</td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          order.paymentStatus === "paid"
                            ? "bg-green-100 text-green-700"
                            : order.paymentStatus === "refunded"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>

                    <td className="p-4">
                      {order.orderStatus === "cancelled" &&
                        order.paymentStatus === "paid" && (
                          <button
                            onClick={() => refundPayment(order._id)}
                            className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-xs font-semibold"
                          >
                            Refund
                          </button>
                        )}
                    </td>

                    <td className="p-4">
                      <select
                        value={order.paymentMethod || "cash"}
                        onChange={(e) =>
                          updatePayment(order._id, e.target.value)
                        }
                        disabled={order.paymentStatus === "paid"}
                        className="border rounded-lg p-2 text-sm disabled:bg-slate-100 disabled:cursor-not-allowed"
                      >
                        <option value="cash">Cash</option>
                        <option value="upi">UPI</option>
                        <option value="card">Card</option>
                      </select>

                      {order.paymentStatus === "pending" &&
                        (order.paymentMethod || "cash") === "cash" && (
                          <button
                            onClick={() => updatePayment(order._id, "cash")}
                            className="mt-2 bg-green-600 text-white px-3 py-2 rounded-lg text-xs hover:bg-green-700"
                          >
                            Confirm Cash
                          </button>
                        )}
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[order.orderStatus] || "bg-slate-100 text-slate-600"}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>

                    <td className="p-4">
                      <select
                        value={order.orderStatus}
                        onChange={(e) =>
                          updateStatus(order._id, e.target.value)
                        }
                        className="border rounded-lg p-2 text-sm"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="preparing">Preparing</option>
                        <option value="ready">Ready</option>
                        <option value="served">Served</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => viewOrderDetails(order._id)}
                        className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-semibold"
                      >
                        <Eye size={17} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Order Details
                </h2>
                <p className="text-sm text-slate-500">
                  {selectedOrder.orderNumber}
                </p>
              </div>

              <button onClick={() => setSelectedOrder(null)}>
                <X />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl">
                  <p className="text-sm text-slate-500">Order Type</p>
                  <p className="font-semibold capitalize">
                    {selectedOrder.orderType}
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl">
                  <p className="text-sm text-slate-500">Payment Status</p>
                  <p className="font-semibold capitalize">
                    {selectedOrder.paymentStatus}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-bold mb-4">Food Items</h3>

                <div className="space-y-3">
                  {selectedOrder.items.map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between border-b pb-3"
                    >
                      <div>
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-sm text-slate-500">
                          Quantity: {item.quantity}
                        </p>
                        {item.notes && (
                          <p className="text-xs text-slate-400">
                            Note: {item.notes}
                          </p>
                        )}
                      </div>

                      <p className="font-semibold">
                        ₹{item.price * item.quantity}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-50 p-5 rounded-xl space-y-3">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{selectedOrder.subtotal}</span>
                </div>

                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>₹{selectedOrder.tax}</span>
                </div>

                <div className="flex justify-between">
                  <span>Discount</span>
                  <span>₹{selectedOrder.discount}</span>
                </div>

                <div className="border-t pt-3 flex justify-between text-lg font-bold">
                  <span>Grand Total</span>
                  <span className="text-emerald-600">
                    ₹{selectedOrder.total}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-sm text-slate-500">Order Status</p>
                <p className="font-semibold capitalize">
                  {selectedOrder.orderStatus}
                </p>
              </div>
            </div>

            <div className="p-6 border-t">
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-full bg-slate-900 text-white py-3 rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;
