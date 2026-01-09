import React from "react";

const Navbar = ({ onMenuClick, onLogout }) => {
  return (
    <nav className="bg-blue-600 text-white flex justify-between items-center px-6 py-3 shadow-md">
      <div className="flex items-center space-x-3">
        <button
          className="lg:hidden block focus:outline-none"
          onClick={onMenuClick}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
        <h1 className="text-xl font-bold tracking-wide">🚗 Shubham Tractors</h1>
      </div>

      <button
        onClick={onLogout}
        className="bg-white text-blue-600 font-semibold px-4 py-1.5 rounded-lg hover:bg-blue-50 transition-all"
      >
        Sign Out
      </button>
    </nav>
  );
};

export default Navbar;
