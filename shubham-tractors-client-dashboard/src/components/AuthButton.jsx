import React from "react";

const AuthButton = ({ text, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg"
    >
      {text}
    </button>
  );
};

export default AuthButton;
