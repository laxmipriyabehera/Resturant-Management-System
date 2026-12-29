import { useEffect, useState } from "react";
import { ShoppingCart, Plus, Minus, Utensils, Leaf } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function CustomerMenu() {
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState(() => {
    return JSON.parse(localStorage.getItem("customerCart") || "[]");
  });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const response = await api.get("/menu");
        setItems(response.data.items || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load menu"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, []);

  useEffect(() => {
    localStorage.setItem("customerCart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find(
        (cartItem) => cartItem._id === item._id
      );

      if (existing) {
        return prev.map((cartItem) =>
          cartItem._id === item._id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }

      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const updateQuantity = (id, change) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item._id === id
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const filteredItems = items.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" || item.foodType === filter;

    return item.isAvailable && matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-6 md:p-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-7 sm:mb-8">

        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
            Explore Our Menu
          </h1>

          <p className="text-slate-500 mt-2 text-sm sm:text-base">
            Choose your favourite food.
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 bg-emerald-100 text-emerald-700 px-5 py-3 rounded-xl font-semibold w-fit">
          <ShoppingCart size={20} />
          Cart: {totalItems}
        </div>

      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 sm:p-5 rounded-xl flex flex-col sm:flex-row gap-3 sm:gap-4 mb-7 sm:mb-8">

        <input
          type="text"
          placeholder="Search food..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full flex-1 min-w-0 border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full sm:w-auto border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="all">All Food</option>
          <option value="veg">Vegetarian</option>
          <option value="non-veg">Non-Vegetarian</option>
          <option value="vegan">Vegan</option>
        </select>

      </div>

      {/* Error */}
      {error && (
        <p className="bg-red-100 text-red-600 p-4 rounded-lg mb-5">
          {error}
        </p>
      )}

      {/* Menu Items */}
      {loading ? (
        <p className="text-center py-10">Loading menu...</p>
      ) : filteredItems.length === 0 ? (
        <p className="text-center py-10 text-slate-500">
          No food items available.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 pb-32">

          {filteredItems.map((item) => {
            const cartItem = cart.find(
              (cartItem) => cartItem._id === item._id
            );

            return (
              <div
                key={item._id}
                className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-lg transition"
              >

                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-48 sm:h-52 object-cover"
                  />
                ) : (
                  <div className="w-full h-48 sm:h-52 bg-slate-200 flex items-center justify-center">
                    <Utensils size={45} className="text-slate-400" />
                  </div>
                )}

                <div className="p-4 sm:p-5">

                  <div className="flex justify-between items-start gap-2">

                    <h2 className="text-lg sm:text-xl font-bold text-slate-800 break-words">
                      {item.name}
                    </h2>

                    <span className="text-emerald-700 font-bold whitespace-nowrap">
                      ₹{item.price}
                    </span>

                  </div>

                  <p className="text-sm text-slate-500 mt-2">
                    {item.description || "Delicious food prepared fresh."}
                  </p>

                  <p className="flex items-center gap-2 text-sm mt-4 text-slate-600">
                    <Leaf
                      size={16}
                      className={
                        item.foodType === "non-veg"
                          ? "text-red-500"
                          : "text-emerald-600"
                      }
                    />
                    {item.foodType}
                  </p>

                  {cartItem ? (
                    <div className="flex items-center justify-between mt-5">

                      <button
                        onClick={() => updateQuantity(item._id, -1)}
                        className="bg-slate-200 p-2 rounded-lg hover:bg-slate-300"
                      >
                        <Minus size={18} />
                      </button>

                      <span className="font-bold">
                        {cartItem.quantity}
                      </span>

                      <button
                        onClick={() => addToCart(item)}
                        className="bg-emerald-600 text-white p-2 rounded-lg hover:bg-emerald-700"
                      >
                        <Plus size={18} />
                      </button>

                    </div>
                  ) : (
                    <button
                      onClick={() => addToCart(item)}
                      className="w-full mt-5 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2"
                    >
                      <Plus size={18} />
                      Add to Cart
                    </button>
                  )}

                </div>
              </div>
            );
          })}

        </div>
      )}

      {/* Fixed Cart Summary */}
      {cart.length > 0 && (
        <div className="fixed bottom-3 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-5 bg-white shadow-xl border rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-4 z-40">

          <div>
            <p className="font-bold text-slate-800 text-sm sm:text-base">
              {totalItems} Items in Cart
            </p>

            <p className="text-emerald-700 font-bold text-lg">
              Total: ₹{totalPrice.toFixed(2)}
            </p>
          </div>

          <button
            onClick={() => navigate("/cart")}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-7 py-3 rounded-lg font-semibold w-full sm:w-auto"
          >
            View Cart
          </button>

        </div>
      )}

    </div>
  );
}

export default CustomerMenu;