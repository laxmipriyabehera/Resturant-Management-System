import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, Utensils, X, Leaf } from "lucide-react";
import api from "../services/api";

function Menu() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const initialForm = {
    name: "",
    description: "",
    category: "",
    price: "",
    foodType: "veg",
    preparationTime: 15,
    isAvailable: true,
    image: "",
  };

  const [form, setForm] = useState(initialForm);

  const [imageFile, setImageFile] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [menuResponse, categoryResponse] = await Promise.all([
        api.get("/menu"),
        api.get("/categories"),
      ]);

      setItems(menuResponse.data.items || []);

      setCategories(
        (categoryResponse.data.categories || []).filter(
          (category) => category.isActive,
        ),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load menu data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setImageFile(null);
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(item._id);
    setImageFile(null);

    setForm({
      name: item.name,
      description: item.description || "",
      category: item.category?._id || "",
      price: item.price,
      foodType: item.foodType,
      preparationTime: item.preparationTime,
      isAvailable: item.isAvailable,
      image: item.image || "",
    });

    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("description", form.description);
      formData.append("category", form.category);
      formData.append("price", Number(form.price));
      formData.append("foodType", form.foodType);
      formData.append("preparationTime", Number(form.preparationTime));
      formData.append("isAvailable", form.isAvailable);

      if (imageFile) {
        formData.append("image", imageFile);
      } else {
        formData.append("image", form.image || "");
      }

      if (editingId) {
        await api.put(`/menu/${editingId}`, formData);
        alert("Menu item updated successfully!");
      } else {
        await api.post("/menu", formData);
        alert("Menu item added successfully!");
      }

      setShowForm(false);
      setForm(initialForm);
      setImageFile(null);
      setEditingId(null);

      await fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save menu item");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this item?")) {
      return;
    }

    try {
      await api.delete(`/menu/${id}`);
      await fetchData();
      alert("Menu item deleted successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete menu item");
    }
  };

  const toggleAvailability = async (item) => {
    try {
      await api.put(`/menu/${item._id}`, {
        isAvailable: !item.isAvailable,
      });

      await fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update availability");
    }
  };

  const filteredItems = items.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter = filter === "all" || item.foodType === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="p-8 space-y-7">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Menu Management</h1>

          <p className="text-sm text-slate-500 mt-1">
            Manage your restaurant food items.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl font-semibold"
        >
          <Plus size={19} />
          Add New Item
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border">
          <p className="text-sm text-slate-500">Total Items</p>
          <h2 className="text-3xl font-bold mt-2">{items.length}</h2>
        </div>

        <div className="bg-white p-5 rounded-2xl border">
          <p className="text-sm text-slate-500">Available Items</p>
          <h2 className="text-3xl font-bold text-emerald-600 mt-2">
            {items.filter((item) => item.isAvailable).length}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-2xl border">
          <p className="text-sm text-slate-500">Unavailable Items</p>
          <h2 className="text-3xl font-bold text-red-500 mt-2">
            {items.filter((item) => !item.isAvailable).length}
          </h2>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl border p-5 flex flex-wrap gap-4 justify-between">
        <div className="relative flex-1 min-w-52">
          <Search
            className="absolute left-4 top-3.5 text-slate-400"
            size={19}
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search food items..."
            className="w-full border rounded-xl pl-11 pr-4 py-3"
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border rounded-xl px-4 py-3"
        >
          <option value="all">All Food Types</option>
          <option value="veg">Vegetarian</option>
          <option value="non-veg">Non-Vegetarian</option>
          <option value="vegan">Vegan</option>
        </select>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl">{error}</div>
      )}

      {/* Menu Items */}
      <div className="bg-white rounded-2xl border overflow-hidden">
        <div className="p-5 border-b">
          <h2 className="font-bold text-lg">All Menu Items</h2>
        </div>

        {loading ? (
          <p className="p-10 text-center text-slate-500">
            Loading menu items...
          </p>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Utensils size={40} className="mx-auto mb-3" />
            <p>No menu items found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-sm">
                <tr>
                  <th className="p-4">Food Item</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Food Type</th>
                  <th className="p-4">Availability</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item._id} className="border-t">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center">
                            <Utensils size={20} />
                          </div>
                        )}

                        <span className="font-semibold text-slate-700">
                          {item.name}
                        </span>
                      </div>
                    </td>

                    <td className="p-4 text-sm text-slate-600">
                      {item.category?.name || "Uncategorized"}
                    </td>

                    <td className="p-4 font-semibold">₹{item.price}</td>

                    <td className="p-4">
                      <span className="flex items-center gap-1 text-sm">
                        <Leaf
                          size={15}
                          className={
                            item.foodType === "non-veg"
                              ? "text-red-500"
                              : "text-emerald-600"
                          }
                        />
                        {item.foodType}
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => toggleAvailability(item)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          item.isAvailable
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {item.isAvailable ? "Available" : "Unavailable"}
                      </button>
                    </td>

                    <td className="p-4">
                      <div className="flex gap-3">
                        <button
                          onClick={() => openEditForm(item)}
                          className="text-blue-600"
                          title="Edit"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          onClick={() => handleDelete(item._id)}
                          className="text-red-500"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-xl font-bold">
                {editingId ? "Edit Menu Item" : "Add New Menu Item"}
              </h2>

              <button onClick={() => setShowForm(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Food Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name: e.target.value,
                    })
                  }
                  className="w-full border rounded-lg p-3"
                  placeholder="Enter food name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      description: e.target.value,
                    })
                  }
                  className="w-full border rounded-lg p-3"
                  placeholder="Food description"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Category
                  </label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value,
                      })
                    }
                    className="w-full border rounded-lg p-3"
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.price}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        price: e.target.value,
                      })
                    }
                    className="w-full border rounded-lg p-3"
                    placeholder="Price"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Food Type
                  </label>
                  <select
                    value={form.foodType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        foodType: e.target.value,
                      })
                    }
                    className="w-full border rounded-lg p-3"
                  >
                    <option value="veg">Vegetarian</option>
                    <option value="non-veg">Non-Vegetarian</option>
                    <option value="vegan">Vegan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Preparation Time (min)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={form.preparationTime}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        preparationTime: e.target.value,
                      })
                    }
                    className="w-full border rounded-lg p-3"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Food Image
                </label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];

                    if (file && file.size > 5 * 1024 * 1024) {
                      alert("Image size must be less than 5 MB");
                      e.target.value = "";
                      return;
                    }

                    setImageFile(file || null);
                  }}
                  className="w-full border rounded-lg p-3"
                />

                {(imageFile || form.image) && (
                  <div className="mt-3">
                    <img
                      src={
                        imageFile ? URL.createObjectURL(imageFile) : form.image
                      }
                      alt="Food Preview"
                      className="w-32 h-32 object-cover rounded-xl border"
                    />
                  </div>
                )}

                <p className="text-xs text-slate-500 mt-2">
                  JPG, PNG or WEBP. Maximum size: 5 MB.
                </p>
              </div>

              
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      isAvailable: e.target.checked,
                    })
                  }
                />
                Available for customers
              </label>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold"
              >
                {editingId ? "Update Item" : "Save Menu Item"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Menu;
