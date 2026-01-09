import React, { useEffect, useState } from "react";
import axios from "axios";

const FilterModal = ({ onClose, onFilterApplied, fetchAll }) => {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({
    soldBy: "",
    purchasedBy: "",
    status: "",
  });
  const [loading, setLoading] = useState(false);

  // fetch all dealers (users)
  const fetchUsers = async () => {
    try {
      const { data } = await axios.get(
        "https://shubham-tractors.onrender.com/api/user/getAllUsers"
      );
      setUsers(data.users || []);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // handle filter apply
  const handleApplyFilter = async () => {
    try {
      setLoading(true);
      const { data } = await axios.post(
        "https://shubham-tractors.onrender.com/api/vehicle/getFilteredVehicles",
        filters
      );
      onFilterApplied(data.vehicles || []);
      onClose();
    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.message || "No vehicles found for given filters"
      );
    } finally {
      setLoading(false);
    }
  };

  // clear filters
  const handleClear = () => {
    setFilters({ soldBy: "", purchasedBy: "", status: "" });
    fetchAll();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
      <div className="bg-white w-full max-w-md rounded-xl shadow-lg p-6 space-y-5 animate-fadeIn">
        {/* Header */}
        <div className="flex justify-between items-center border-b pb-2">
          <h2 className="text-xl font-bold text-indigo-600">Filter Vehicles</h2>
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-red-500 text-lg"
          >
            ✕
          </button>
        </div>

        {/* Sold By */}
        <div>
          <label className="block text-sm font-medium mb-1">Sold By</label>
          <select
            value={filters.soldBy}
            onChange={(e) => setFilters({ ...filters, soldBy: e.target.value })}
            className="w-full border rounded-md p-2 focus:ring-2 focus:ring-indigo-400 outline-none"
          >
            <option value="">-- Select Dealer --</option>
            {users.map((u) => (
              <option key={u._id} value={u.userId}>
                {u.name} ({u.email})
              </option>
            ))}
          </select>
        </div>

        {/* Purchased By */}
        <div>
          <label className="block text-sm font-medium mb-1">Purchased By</label>
          <select
            value={filters.purchasedBy}
            onChange={(e) =>
              setFilters({ ...filters, purchasedBy: e.target.value })
            }
            className="w-full border rounded-md p-2 focus:ring-2 focus:ring-indigo-400 outline-none"
          >
            <option value="">-- Select Dealer --</option>
            {users.map((u) => (
              <option key={u._id} value={u.userId}>
                {u.name} ({u.email})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Vehicle Status
          </label>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="w-full border rounded-md p-2 focus:ring-2 focus:ring-indigo-400 outline-none"
          >
            <option value="">-- All --</option>
            <option value="available">Available</option>
            <option value="sold">Sold</option>
          </select>
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={handleClear}
            className="px-4 py-2 rounded-md border text-gray-600 hover:bg-gray-100 font-medium"
          >
            Clear
          </button>
          <button
            onClick={handleApplyFilter}
            disabled={loading}
            className={`px-4 py-2 rounded-md bg-indigo-600 text-white font-semibold hover:bg-indigo-700 ${
              loading && "opacity-60 cursor-not-allowed"
            }`}
          >
            {loading ? "Filtering..." : "Apply"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FilterModal;
