import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Users,
  X,
  Phone,
  Mail,
  MapPin
} from "lucide-react";

import api from "../services/api";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const initialForm = {
    name: "",
    phone: "",
    email: "",
    address: ""
  };

  const [form, setForm] = useState(initialForm);

  // Fetch customers
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/customers");

      setCustomers(response.data.customers || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load customers"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Open Add Form
  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setShowForm(true);
  };

  // Open Edit Form
  const openEditForm = (customer) => {
    setEditingId(customer._id);

    setForm({
      name: customer.name || "",
      phone: customer.phone || "",
      email: customer.email || "",
      address: customer.address || ""
    });

    setShowForm(true);
  };

  // Submit Form
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await api.put(`/customers/${editingId}`, form);
        alert("Customer updated successfully!");
      } else {
        await api.post("/customers", form);
        alert("Customer added successfully!");
      }

      setShowForm(false);
      setForm(initialForm);
      setEditingId(null);

      await fetchCustomers();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Failed to save customer"
      );
    }
  };

  // Delete Customer
  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this customer?"
      )
    ) {
      return;
    }

    try {
      await api.delete(`/customers/${id}`);
      alert("Customer deleted successfully!");

      await fetchCustomers();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Failed to delete customer"
      );
    }
  };

  // Search Customers
  const filteredCustomers = customers.filter((customer) => {
    const searchText = search.toLowerCase();

    return (
      customer.name?.toLowerCase().includes(searchText) ||
      customer.email?.toLowerCase().includes(searchText) ||
      customer.phone?.includes(searchText)
    );
  });

  return (
    <div className="p-8 space-y-7">

      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Customer Management
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Manage your restaurant customers.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl font-semibold"
        >
          <Plus size={19} />
          Add New Customer
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

        <div className="bg-white p-5 rounded-2xl border">
          <p className="text-sm text-slate-500">
            Total Customers
          </p>

          <h2 className="text-3xl font-bold mt-2">
            {customers.length}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-2xl border">
          <p className="text-sm text-slate-500">
            Total Orders
          </p>

          <h2 className="text-3xl font-bold text-emerald-600 mt-2">
            {customers.reduce(
              (total, customer) =>
                total + (customer.totalOrders || 0),
              0
            )}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-2xl border">
          <p className="text-sm text-slate-500">
            Customers Found
          </p>

          <h2 className="text-3xl font-bold text-blue-600 mt-2">
            {filteredCustomers.length}
          </h2>
        </div>

      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border p-5">

        <div className="relative">
          <Search
            className="absolute left-4 top-3.5 text-slate-400"
            size={19}
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by name, email or phone..."
            className="w-full border rounded-xl pl-11 pr-4 py-3"
          />
        </div>

      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl">
          {error}
        </div>
      )}

      {/* Customer Table */}
      <div className="bg-white rounded-2xl border overflow-hidden">

        <div className="p-5 border-b">
          <h2 className="font-bold text-lg">
            All Customers
          </h2>
        </div>

        {loading ? (
          <p className="p-10 text-center text-slate-500">
            Loading customers...
          </p>
        ) : filteredCustomers.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Users size={40} className="mx-auto mb-3" />
            <p>No customers found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-slate-50 text-slate-500 text-sm">
                <tr>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Address</th>
                  <th className="p-4">Orders</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer._id} className="border-t">

                    <td className="p-4">
                      <div className="flex items-center gap-3">

                        <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center font-bold">
                          {customer.name?.charAt(0).toUpperCase()}
                        </div>

                        <span className="font-semibold text-slate-700">
                          {customer.name}
                        </span>

                      </div>
                    </td>

                    <td className="p-4 text-sm text-slate-600">
                      {customer.phone}
                    </td>

                    <td className="p-4 text-sm text-slate-600">
                      {customer.email || "-"}
                    </td>

                    <td className="p-4 text-sm text-slate-600">
                      {customer.address || "-"}
                    </td>

                    <td className="p-4">
                      <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">
                        {customer.totalOrders || 0}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex gap-3">

                        <button
                          onClick={() => openEditForm(customer)}
                          className="text-blue-600"
                          title="Edit"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          onClick={() => handleDelete(customer._id)}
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

      {/* Add / Edit Customer Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

          <div className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">

            <div className="p-6 border-b flex justify-between items-center">

              <h2 className="text-xl font-bold">
                {editingId ? "Edit Customer" : "Add New Customer"}
              </h2>

              <button onClick={() => setShowForm(false)}>
                <X />
              </button>

            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">

              <div>
                <label className="block text-sm font-medium mb-2">
                  Customer Name
                </label>

                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  className="w-full border rounded-lg p-3"
                  placeholder="Enter customer name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Phone Number
                </label>

                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value })
                  }
                  className="w-full border rounded-lg p-3"
                  placeholder="Enter phone number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Email Address
                </label>

                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  className="w-full border rounded-lg p-3"
                  placeholder="Enter email address"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Address
                </label>

                <textarea
                  value={form.address}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                  className="w-full border rounded-lg p-3"
                  placeholder="Enter customer address"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold"
              >
                {editingId ? "Update Customer" : "Save Customer"}
              </button>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default Customers;