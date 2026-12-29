import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Package, RefreshCw } from "lucide-react";
import api from "../services/api";

function MyOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/orders", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("customerToken")}`,
        },
      });

      setOrders(response.data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load your orders.");
    } finally {
      setLoading(false);
    }
  };

  const cancelOrder = async (orderId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmCancel) return;

    try {
      await api.patch(
        `/orders/${orderId}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("customerToken")}`,
          },
        }
      );

      alert("Order cancelled successfully!");
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to cancel order.");
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-700",
      confirmed: "bg-blue-100 text-blue-700",
      preparing: "bg-orange-100 text-orange-700",
      ready: "bg-purple-100 text-purple-700",
      served: "bg-indigo-100 text-indigo-700",
      completed: "bg-green-100 text-green-700",
      cancelled: "bg-red-100 text-red-700",
    };

    return colors[status] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:p-6 md:p-10">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
          <div>
            <button
              onClick={() => navigate("/customer-dashboard")}
              className="flex items-center gap-2 text-emerald-700 mb-4 text-sm sm:text-base"
            >
              <ArrowLeft size={18} />
              Back to Dashboard
            </button>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
              My Orders
            </h1>

            <p className="text-slate-500 mt-2 text-sm sm:text-base">
              Track and manage your orders.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-lg w-full sm:w-auto"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="text-center py-16 text-slate-500">
            Loading your orders...
          </div>

        ) : error ? (
          <div className="bg-red-100 text-red-700 p-5 rounded-lg">
            {error}
          </div>

        ) : orders.length === 0 ? (
          <div className="bg-white rounded-xl p-7 sm:p-12 text-center shadow-sm">
            <Package
              size={55}
              className="mx-auto text-slate-400 mb-4"
            />

            <h2 className="text-xl font-semibold text-slate-800">
              No Orders Yet
            </h2>

            <p className="text-slate-500 mt-2">
              Your orders will appear here.
            </p>

            <button
              onClick={() => navigate("/customer-menu")}
              className="mt-6 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg"
            >
              Explore Menu
            </button>
          </div>

        ) : (

          /* Orders List */
          <div className="space-y-5">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white rounded-xl shadow-sm p-4 sm:p-6"
              >

                {/* Order Header */}
                <div className="flex flex-col sm:flex-row sm:justify-between gap-3 mb-5">
                  <div className="min-w-0">
                    <h2 className="font-bold text-lg text-slate-800 break-words">
                      {order.orderNumber}
                    </h2>

                    <p className="text-sm text-slate-500 mt-1">
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <span
                    className={`px-4 py-2 rounded-full text-sm font-semibold capitalize h-fit w-fit ${getStatusColor(
                      order.orderStatus
                    )}`}
                  >
                    {order.orderStatus}
                  </span>
                </div>

                {/* Ordered Items */}
                <div className="space-y-3 border-t border-b py-4">
                  {order.items?.map((item, index) => (
                    <div
                      key={item._id || index}
                      className="flex justify-between items-start gap-3 text-slate-600 text-sm sm:text-base"
                    >
                      <span className="break-words min-w-0">
                        {item.name} × {item.quantity}
                      </span>

                      <span className="font-medium whitespace-nowrap">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Order Information */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">

                  <div>
                    <p className="text-sm text-slate-500">
                      Order Type
                    </p>

                    <p className="font-semibold capitalize">
                      {order.orderType}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Payment Status
                    </p>

                    <p className="font-semibold capitalize">
                      {order.paymentStatus}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Total Amount
                    </p>

                    <p className="text-xl font-bold text-emerald-700">
                      ₹{Number(order.total || 0).toFixed(2)}
                    </p>
                  </div>

                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 mt-5">

                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg w-full sm:w-auto"
                  >
                    View Details
                  </button>

                  {["pending", "confirmed"].includes(order.orderStatus) && (
                    <button
                      onClick={() => cancelOrder(order._id)}
                      className="bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-lg w-full sm:w-auto"
                    >
                      Cancel Order
                    </button>
                  )}

                </div>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-3 sm:p-4 z-50">

          <div className="bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl p-4 sm:p-6 shadow-xl">

            <div className="flex justify-between items-center mb-5 gap-3">
              <h2 className="text-lg sm:text-xl font-bold text-slate-800">
                Order Details
              </h2>

              <button
                onClick={() => setSelectedOrder(null)}
                className="text-slate-500 hover:text-red-600 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-3 text-sm sm:text-base break-words">
              <p>
                <strong>Order Number:</strong>{" "}
                {selectedOrder.orderNumber}
              </p>

              <p>
                <strong>Date:</strong>{" "}
                {new Date(selectedOrder.createdAt).toLocaleString()}
              </p>

              <p>
                <strong>Order Type:</strong>{" "}
                <span className="capitalize">
                  {selectedOrder.orderType}
                </span>
              </p>

              <p>
                <strong>Order Status:</strong>{" "}
                <span className="capitalize">
                  {selectedOrder.orderStatus}
                </span>
              </p>

              <p>
                <strong>Payment Status:</strong>{" "}
                <span className="capitalize">
                  {selectedOrder.paymentStatus}
                </span>
              </p>
            </div>

            <hr className="my-5" />

            <h3 className="font-bold mb-3">
              Ordered Items
            </h3>

            {selectedOrder.items?.map((item, index) => (
              <div
                key={item._id || index}
                className="flex justify-between items-start gap-3 mb-3 text-sm sm:text-base"
              >
                <span className="break-words min-w-0">
                  {item.name} × {item.quantity}
                </span>

                <span className="whitespace-nowrap">
                  ₹{(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}

            <hr className="my-4" />

            <div className="flex justify-between items-center gap-3 text-lg font-bold">
              <span>Total Amount</span>

              <span className="text-emerald-700 whitespace-nowrap">
                ₹{Number(selectedOrder.total || 0).toFixed(2)}
              </span>
            </div>

            <button
              onClick={() => setSelectedOrder(null)}
              className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg"
            >
              Close
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

export default MyOrders;
