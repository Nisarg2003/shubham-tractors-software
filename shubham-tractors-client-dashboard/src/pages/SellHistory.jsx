import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import axios from "axios";
import { useSelector } from "react-redux";

const SellHistory = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [soldVehicles, setSoldVehicles] = useState([]);
  const [filterSoldBy, setFilterSoldBy] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const user = useSelector((state) => state.user.user);

  // Fetch all dealers (users)
  const fetchUsers = async () => {
    try {
      const { data } = await axios.get(
        "https://shubham-tractors.onrender.com/api/user/getAllUsers"
      );
      setUsers(data.users || []);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    }
  };

  // Fetch sell history
  const fetchSellHistory = async () => {
    try {
      setLoading(true);
      const { data } = await axios.post(
        "https://shubham-tractors.onrender.com/api/vehicle/getAllSoldVehicles",
        {
          soldBy: filterSoldBy || "", // optional filter
        }
      );
      setSoldVehicles(data.soldVehicles || []);
    } catch (err) {
      console.error("Failed to fetch sold vehicles:", err);
      setSoldVehicles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchSellHistory();
  }, []);

  const handleFilter = async () => {
    fetchSellHistory();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar */}
      <Navbar onMenuClick={() => setIsSidebarOpen(true)} />

      {/* Sidebar */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <main className="flex-1 p-6 lg:ml-64 transition-all duration-300">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <h1 className="text-2xl font-bold text-blue-700">
            Vehicle Sell History
          </h1>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <select
              className="border rounded-md p-2 w-full sm:w-60"
              value={filterSoldBy}
              onChange={(e) => setFilterSoldBy(e.target.value)}
            >
              <option value="">All Dealers</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.userId})
                </option>
              ))}
            </select>
            <button
              onClick={handleFilter}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Filter
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white shadow-md rounded-lg overflow-x-auto">
          {loading ? (
            <div className="flex justify-center py-10">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : soldVehicles.length === 0 ? (
            <p className="text-center py-6 text-gray-600">
              No sold vehicles found
            </p>
          ) : (
            <table className="min-w-full text-sm text-left text-gray-700">
              <thead className="bg-blue-600 text-white">
                <tr>
                  <th className="px-4 py-3">Customer Name</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Vehicle Reg. No.</th>
                  <th className="px-4 py-3">Seller</th>
                  <th className="px-4 py-3">Sale Price</th>
                  <th className="px-4 py-3">Remaining</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {soldVehicles.map((item) => (
                  <tr
                    key={item._id}
                    className="border-b hover:bg-gray-50 transition"
                  >
                    <td className="px-4 py-3">{item.soldTo?.name || "N/A"}</td>
                    <td className="px-4 py-3">
                      {item.soldTo?.contactNo || "N/A"}
                    </td>
                    <td className="px-4 py-3">{item.soldTo?.email || "N/A"}</td>
                    <td className="px-4 py-3">
                      {item.vehicleId?.registrationNumber || "N/A"}
                    </td>
                    <td className="px-4 py-3">{item.soldBy?.name || "N/A"}</td>
                    <td className="px-4 py-3 text-green-600 font-semibold">
                      ₹{item.sellPrice?.toLocaleString() || 0}
                    </td>
                    <td
                      className={`px-4 py-3 font-semibold ${
                        item.remainingAmount > 0
                          ? "text-red-600"
                          : "text-green-600"
                      }`}
                    >
                      ₹{item.remainingAmount?.toLocaleString() || 0}
                    </td>
                    <td className="px-4 py-3">
                      {new Date(item.saleDate).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
};

export default SellHistory;
