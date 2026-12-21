import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Grid2X2,
  CheckCircle,
  Clock,
  Users
} from "lucide-react";

import api from "../services/api";

function Tables() {
  const [tables, setTables] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    tableNumber: "",
    capacity: 4,
    status: "available",
    location: ""
  });

  const fetchTables = async () => {
    try {
      const res = await api.get("/tables");
      setTables(res.data.tables || []);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to load tables");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const resetForm = () => {
    setForm({
      tableNumber: "",
      capacity: 4,
      status: "available",
      location: ""
    });
    setEditingId(null);
    setShowModal(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await api.put(`/tables/${editingId}`, form);
        alert("Table updated successfully");
      } else {
        await api.post("/tables", form);
        alert("Table created successfully");
      }

      resetForm();
      fetchTables();
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong");
    }
  };

  const handleEdit = (table) => {
    setEditingId(table._id);

    setForm({
      tableNumber: table.tableNumber,
      capacity: table.capacity,
      status: table.status,
      location: table.location || ""
    });

    setShowModal(true);
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this table?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/tables/${id}`);
      alert("Table deleted successfully");
      fetchTables();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete table");
    }
  };

  const filteredTables = tables.filter((table) => {
    const matchesSearch =
      table.tableNumber.toLowerCase().includes(search.toLowerCase()) ||
      (table.location || "").toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" || table.status === filter;

    return matchesSearch && matchesFilter;
  });

  const total = tables.length;
  const available = tables.filter(t => t.status === "available").length;
  const occupied = tables.filter(t => t.status === "occupied").length;
  const reserved = tables.filter(t => t.status === "reserved").length;

  const statusStyle = {
    available: "bg-green-100 text-green-700",
    occupied: "bg-red-100 text-red-700",
    reserved: "bg-yellow-100 text-yellow-700"
  };

  return (
    <div className="p-8 space-y-7">

      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Table Management
          </h1>
          <p className="text-slate-500 mt-1">
            Manage restaurant tables and availability.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl flex items-center gap-2"
        >
          <Plus size={18} />
          Add New Table
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

        <StatCard title="Total Tables" value={total} icon={Grid2X2} />

        <StatCard title="Available" value={available} icon={CheckCircle} />

        <StatCard title="Occupied" value={occupied} icon={Users} />

        <StatCard title="Reserved" value={reserved} icon={Clock} />

      </div>

      {/* Search and Filter */}
      <div className="bg-white p-5 rounded-2xl shadow-sm flex flex-wrap gap-4">

        <div className="flex items-center border rounded-xl px-4 flex-1 min-w-[220px]">
          <Search size={18} className="text-slate-400" />

          <input
            type="text"
            placeholder="Search table number or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full p-3 outline-none"
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border rounded-xl px-4 py-3"
        >
          <option value="all">All Tables</option>
          <option value="available">Available</option>
          <option value="occupied">Occupied</option>
          <option value="reserved">Reserved</option>
        </select>

      </div>

      {/* Tables List */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">

        <div className="p-5 border-b">
          <h2 className="text-xl font-semibold text-slate-800">
            Restaurant Tables
          </h2>
        </div>

        {loading ? (
          <p className="p-8 text-center">Loading tables...</p>
        ) : filteredTables.length === 0 ? (
          <p className="p-8 text-center text-slate-500">
            No tables found.
          </p>
        ) : (

          <div className="overflow-x-auto">
            <table className="w-full text-left">

              <thead className="bg-slate-50 text-slate-500 text-sm">
                <tr>
                  <th className="p-4">Table Number</th>
                  <th className="p-4">Capacity</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTables.map((table) => (
                  <tr key={table._id} className="border-t hover:bg-slate-50">

                    <td className="p-4 font-semibold">
                      {table.tableNumber}
                    </td>

                    <td className="p-4">
                      {table.capacity} Persons
                    </td>

                    <td className="p-4">
                      {table.location || "-"}
                    </td>

                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusStyle[table.status] || "bg-slate-100 text-slate-700"}`}>
                        {table.status}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex gap-3">

                        <button
                          onClick={() => handleEdit(table)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          onClick={() => handleDelete(table._id)}
                          className="text-red-600 hover:text-red-800"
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

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">

          <div className="bg-white rounded-2xl p-6 w-full max-w-lg">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">
                {editingId ? "Edit Table" : "Add New Table"}
              </h2>

              <button onClick={resetForm}>
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              <div>
                <label className="block mb-2 text-sm font-medium">
                  Table Number
                </label>

                <input
                  type="text"
                  required
                  placeholder="T-02"
                  value={form.tableNumber}
                  onChange={(e) =>
                    setForm({ ...form, tableNumber: e.target.value })
                  }
                  className="w-full border rounded-xl p-3"
                />
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium">
                  Capacity
                </label>

                <input
                  type="number"
                  required
                  min="1"
                  value={form.capacity}
                  onChange={(e) =>
                    setForm({ ...form, capacity: Number(e.target.value) })
                  }
                  className="w-full border rounded-xl p-3"
                />
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium">
                  Location
                </label>

                <input
                  type="text"
                  placeholder="Indoor / Outdoor"
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  className="w-full border rounded-xl p-3"
                />
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium">
                  Status
                </label>

                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                  className="w-full border rounded-xl p-3"
                >
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="reserved">Reserved</option>
                </select>
              </div>

              <div className="flex gap-3 pt-3">

                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 border rounded-xl py-3"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 bg-emerald-600 text-white rounded-xl py-3 hover:bg-emerald-700"
                >
                  {editingId ? "Update Table" : "Create Table"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

function StatCard({ title, value, icon: Icon }) {
  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm flex items-center justify-between">
      <div>
        <p className="text-slate-500 text-sm">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800 mt-2">
          {value}
        </h3>
      </div>

      <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl">
        <Icon size={24} />
      </div>
    </div>
  );
}

export default Tables;