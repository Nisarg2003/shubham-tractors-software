import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import SellVehicleModal from "./SellVehicleModal";
import AddSellPaymentModal from "./AddSellPaymentModal";
import AddExpenseModal from "./AddExpenseModal";
import AddPaymentModal from "./AddPaymentModal";

const VehicleCard = ({ vehicle, onVehicleSold, onVehicleUpdated }) => {
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isSellPaymentModalOpen, setIsSellPaymentModalOpen] = useState(false);

  const navigate = useNavigate();

  // Stop event bubbling from buttons triggering navigation
  const stopClick = (e) => e.stopPropagation();

  return (
    <>
      <div
        onClick={() => navigate(`/vehicle/${vehicle._id}`)}
        className="bg-white rounded-xl shadow-md p-5 border hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col justify-between"
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-blue-600">
            {vehicle.make} {vehicle.model}
          </h3>
          <span
            className={`text-sm px-3 py-1 rounded-full ${
              vehicle.status === "available"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {vehicle.status.toUpperCase()}
          </span>
        </div>

        {/* Vehicle Info */}
        <div className="text-gray-700 space-y-1 text-sm mb-4">
          <p>
            <span className="font-semibold">Year:</span> {vehicle.year}
          </p>
          <p>
            <span className="font-semibold">Registration:</span>{" "}
            {vehicle.registrationNumber}
          </p>
          <p>
            <span className="font-semibold">Purchase ID:</span>{" "}
            {vehicle.purchaseId || "N/A"}
          </p>
          <p>
            <span className="font-semibold">Sell ID:</span>{" "}
            {vehicle.sellId || "N/A"}
          </p>
        </div>

        {/* Action Buttons */}
        <div
          className="mt-auto flex flex-col gap-2"
          onClick={stopClick} // prevent card click
        >
          {vehicle.status === "available" ? (
            <>
              <button
                onClick={() => setIsPaymentModalOpen(true)}
                className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 rounded-lg transition"
              >
                + Add Payment Details
              </button>

              <button
                onClick={() => setIsExpenseModalOpen(true)}
                className="w-full bg-purple-500 hover:bg-purple-600 text-white font-semibold py-2 rounded-lg transition"
              >
                + Add Expense Details
              </button>

              <button
                onClick={() => setIsSellModalOpen(true)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
              >
                Sell Vehicle
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsSellPaymentModalOpen(true)}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg transition"
            >
              + Add Sell Payment Details
            </button>
          )}
        </div>
      </div>

      {/* Modals */}
      {isSellModalOpen && (
        <SellVehicleModal
          vehicle={vehicle}
          onClose={() => setIsSellModalOpen(false)}
          onVehicleSold={onVehicleSold}
        />
      )}

      {isPaymentModalOpen && (
        <AddPaymentModal
          vehicle={vehicle}
          onClose={() => setIsPaymentModalOpen(false)}
          onUpdated={onVehicleUpdated}
        />
      )}

      {isExpenseModalOpen && (
        <AddExpenseModal
          vehicle={vehicle}
          onClose={() => setIsExpenseModalOpen(false)}
          onUpdated={onVehicleUpdated}
        />
      )}

      {isSellPaymentModalOpen && (
        <AddSellPaymentModal
          vehicle={vehicle}
          onClose={() => setIsSellPaymentModalOpen(false)}
          onUpdated={onVehicleUpdated}
        />
      )}
    </>
  );
};

export default VehicleCard;
