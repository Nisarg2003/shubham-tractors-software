import React from "react";
import { useNavigate } from "react-router-dom";

const Sidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-30 z-40 lg:hidden"
          onClick={onClose}
        ></div>
      )}

      <aside
        className={`fixed top-0 left-0 h-full bg-white shadow-md z-50 w-64 transform 
          ${isOpen ? "translate-x-0" : "-translate-x-full"} 
          lg:translate-x-0 transition-transform duration-300 ease-in-out`}
      >
        <div className="flex flex-col h-full">
          <div className="p-6 text-2xl font-bold text-blue-600 border-b">
            Menu
          </div>
          <nav className="flex-1 p-4 space-y-3">
            <button
              onClick={() => navigate("/dashboard")}
              className="w-full text-left py-2 px-3 rounded-lg hover:bg-blue-100 text-gray-800 font-medium"
            >
              🏠 Home
            </button>
            <button
              onClick={() => navigate("/sell-history")}
              className="w-full text-left px-3 rounded-lg hover:bg-blue-100 text-gray-800 font-medium"
            >
              🚗 Vehicle Sell History
            </button>
            <button
              onClick={() => navigate("/reports")}
              className="w-full text-left px-3 rounded-lg hover:bg-blue-100 text-gray-800 font-medium"
            >
              📊 Reports
            </button>
          </nav>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
