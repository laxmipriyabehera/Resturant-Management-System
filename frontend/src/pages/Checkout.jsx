import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingBag, ArrowLeft, CheckCircle } from "lucide-react";
import api from "../services/api";

function Checkout() {
  const navigate = useNavigate();

  const [cart] = useState(() =>
    JSON.parse(localStorage.getItem("customerCart") || "[]")
  );

  const [orderType, setOrderType] = useState("takeaway");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const tax = 0;
  const discount = 0;
  const total = subtotal + tax - discount;

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      setMessage("Your cart is empty.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const orderData = {
        orderNumber: `ORD-${Date.now()}`,
        orderType,
        items: cart.map((item) => ({
          menuItem: item._id,
          name: item.name,
          quantity: item.quantity,
          price: item.price
        })),
        subtotal,
        tax,
        discount,
        total
      };

      const response = await api.post("/orders", orderData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("customerToken")}`
        }
      });

      if (response.data.success) {
        localStorage.removeItem("customerCart");
        setMessage("Order placed successfully!");

        setTimeout(() => {
          navigate("/customer-dashboard");
        }, 1500);
      }
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to place order."
      );
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0 && !message.includes("successfully")) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
        <ShoppingBag size={60} className="text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800">
          Your Cart is Empty
        </h2>
        <button
          onClick={() => navigate("/customer-menu")}
          className="mt-5 bg-emerald-600 text-white px-6 py-3 rounded-lg"
        >
          Explore Menu
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">

        <button
          onClick={() => navigate("/cart")}
          className="flex items-center gap-2 text-emerald-700 mb-6"
        >
          <ArrowLeft size={18} />
          Back to Cart
        </button>

        <h1 className="text-3xl font-bold text-gray-800 mb-6">
          Checkout
        </h1>

        {message && (
          <div className="mb-5 p-4 rounded-lg bg-emerald-100 text-emerald-800">
            {message}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">

          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h2 className="text-xl font-semibold mb-5">
              Order Details
            </h2>

            <label className="block text-gray-700 font-medium mb-2">
              Select Order Type
            </label>

            <select
              value={orderType}
              onChange={(e) => setOrderType(e.target.value)}
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="dine-in">Dine In</option>
              <option value="takeaway">Takeaway</option>
              <option value="delivery">Delivery</option>
            </select>

            <h3 className="font-semibold mt-7 mb-4">
              Your Items
            </h3>

            <div className="space-y-4">
              {cart.map((item) => (
                <div
                  key={item._id}
                  className="flex justify-between border-b pb-3"
                >
                  <div>
                    <p className="font-medium text-gray-800">
                      {item.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      ₹{item.price} × {item.quantity}
                    </p>
                  </div>

                  <p className="font-semibold">
                    ₹{item.price * item.quantity}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm h-fit">
            <h2 className="text-xl font-semibold mb-5">
              Order Summary
            </h2>

            <div className="space-y-3 text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between">
                <span>Tax</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>

              <div className="flex justify-between">
                <span>Discount</span>
                <span>₹{discount.toFixed(2)}</span>
              </div>

              <hr />

              <div className="flex justify-between text-xl font-bold text-gray-800">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={loading || cart.length === 0}
              className="w-full mt-7 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2"
            >
              {loading ? (
                "Placing Order..."
              ) : (
                <>
                  <CheckCircle size={20} />
                  Place Order
                </>
              )}
            </button>

            <p className="text-xs text-gray-500 mt-3 text-center">
              Payment will be handled separately.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Checkout;