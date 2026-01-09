import React from "react";

const AuthCard = ({ title, children, footer }) => {
  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-r from-blue-100 via-white to-blue-100">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
        <h2 className="text-3xl font-bold text-center text-blue-600 mb-6">
          {title}
        </h2>
        {children}
        <div className="mt-4 text-center text-sm text-gray-600">{footer}</div>
      </div>
    </div>
  );
};

export default AuthCard;
