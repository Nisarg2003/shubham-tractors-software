import React from "react";

const SearchBar = ({ value, onChange }) => {
  return (
    <div className="mb-6">
      <input
        type="text"
        placeholder="Search by make, model, or registration number..."
        value={value}
        onChange={onChange}
        className="w-full md:w-1/2 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
      />
    </div>
  );
};

export default SearchBar;
