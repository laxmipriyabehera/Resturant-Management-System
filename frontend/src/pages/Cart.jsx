import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingCart, Plus, Minus, Trash2, ArrowLeft } from "lucide-react";

function Cart() {
  const navigate = useNavigate();

  const [cart, setCart] = useState(() =>
    JSON.parse(localStorage.getItem("customerCart") || "[]")
  );

  const updateCart = (updatedCart) => {
    setCart(updatedCart);
    localStorage.setItem("customerCart", JSON.stringify(updatedCart));
  };

  const updateQuantity = (id, change) => {
    const updatedCart = cart
      .map((item) =>
        item._id === id
          ? { ...item, quantity: item.quantity + change }
          : item
      )
      .filter((item) => item.quantity > 0);

    updateCart(updatedCart);
  };

  const removeItem = (id) => {
    updateCart(cart.filter((item) => item._id !== id));
  };

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-10">

      <div className="max-w-5xl mx-auto">

        <button
          onClick={() => navigate("/customer-menu")}
          className="flex items-center gap-2 text-emerald-700 mb-6"
        >
          <ArrowLeft size={20} />
          Continue Shopping
        </button>

        <h1 className="text-3xl font-bold text-slate-800 mb-8">
          My Cart
        </h1>

        {cart.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <ShoppingCart
              size={50}
              className="mx-auto text-slate-400 mb-4"
            />

            <h2 className="text-xl font-semibold">
              Your cart is empty
            </h2>

            <button
              onClick={() => navigate("/customer-menu")}
              className="mt-5 bg-emerald-600 text-white px-6 py-3 rounded-lg"
            >
              Explore Menu
            </button>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">

              {cart.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-wrap items-center justify-between gap-4 p-5 border-b"
                >
                  <div className="flex items-center gap-4">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-20 h-20 bg-slate-100 rounded-lg flex items-center justify-center">
                        <ShoppingCart />
                      </div>
                    )}

                    <div>
                      <h3 className="font-bold text-slate-800">
                        {item.name}
                      </h3>

                      <p className="text-emerald-700 font-semibold">
                        ₹{item.price}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">

                    <button
                      onClick={() => updateQuantity(item._id, -1)}
                      className="bg-slate-100 p-2 rounded-lg"
                    >
                      <Minus size={18} />
                    </button>

                    <span className="font-bold">
                      {item.quantity}
                    </span>

                    <button
                      onClick={() => updateQuantity(item._id, 1)}
                      className="bg-slate-100 p-2 rounded-lg"
                    >
                      <Plus size={18} />
                    </button>

                    <button
                      onClick={() => removeItem(item._id)}
                      className="text-red-500 p-2"
                    >
                      <Trash2 size={20} />
                    </button>

                  </div>

                  <p className="font-bold">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </p>

                </div>
              ))}

            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 mt-6">

              <div className="flex justify-between text-xl font-bold">
                <span>Total Amount</span>
                <span className="text-emerald-700">
                  ₹{totalPrice.toFixed(2)}
                </span>
              </div>

              <button
                onClick={() => navigate("/checkout")}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg font-semibold mt-6"
              >
                Proceed to Checkout
              </button>

            </div>
          </>
        )}

      </div>
    </div>
  );
}

export default Cart;