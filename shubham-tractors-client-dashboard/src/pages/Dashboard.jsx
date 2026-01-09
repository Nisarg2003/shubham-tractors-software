import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import SearchBar from "../components/SearchBar";
import VehicleCard from "../components/VehicleCard";
import AddVehicleModal from "../components/AddVehicleModal";
import { useDispatch } from "react-redux";
import { clearUser } from "../features/userSlice";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import FilterModal from "../components/FilterModal";

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const handleLogout = () => {
    dispatch(clearUser());
    navigate("/login");
  };

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(
        "https://shubham-tractors.onrender.com/api/vehicle/getAllVehicles"
      );
      setVehicles(data.vehicles || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const filteredVehicles = vehicles.filter(
    (v) =>
      v.make.toLowerCase().includes(search.toLowerCase()) ||
      v.model.toLowerCase().includes(search.toLowerCase()) ||
      v.registrationNumber.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar
        onMenuClick={() => setIsSidebarOpen(true)}
        onLogout={handleLogout}
      />
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <main className="flex-1 p-6 lg:ml-64 transition-all duration-300">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-3">
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="flex gap-3 w-full sm:w-auto justify-center sm:justify-end">
            <button
              onClick={() => setIsFilterOpen(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-all w-full sm:w-auto"
            >
              🔍 Filter
            </button>

            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-all w-full sm:w-auto"
            >
              ➕ Add Vehicle
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
            {filteredVehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle._id}
                vehicle={vehicle}
                onVehicleSold={fetchVehicles}
              />
            ))}
          </div>
        )}
      </main>
      <AddVehicleModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onVehicleAdded={fetchVehicles}
      />

      {isFilterOpen && (
        <FilterModal
          onClose={() => setIsFilterOpen(false)}
          onFilterApplied={setVehicles}
          fetchAll={fetchVehicles}
        />
      )}
    </div>
  );
};

export default Dashboard;
