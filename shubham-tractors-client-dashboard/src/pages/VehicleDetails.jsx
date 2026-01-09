import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const VehicleDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchVehicle = async () => {
    try {
      const { data } = await axios.get(
        `https://shubham-tractors.onrender.com/api/vehicle/getVehicleById/${id}`
      );
      setVehicle(data.vehicle);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicle();
  }, [id]);

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

  if (!vehicle) return <p className="text-center mt-10">Vehicle not found.</p>;

  const purchase = vehicle.purchaseId;
  const sell = vehicle.sellId;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="mb-4 bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-md text-sm font-medium"
      >
        ← Back
      </button>

      {/* Vehicle Header */}
      <div className="bg-white shadow-md rounded-xl p-6 mb-6">
        <div className="flex flex-col md:flex-row justify-between md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">
              {vehicle.make} {vehicle.model}
            </h1>
            <p className="text-gray-600">
              Reg. No: {vehicle.registrationNumber}
            </p>
            <p className="text-gray-600">Year: {vehicle.year}</p>
            <span
              className={`mt-2 inline-block px-3 py-1 text-sm rounded-full ${
                vehicle.status === "available"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {vehicle.status.toUpperCase()}
            </span>
          </div>
          <div className="text-right mt-4 md:mt-0">
            <p className="text-gray-500 text-sm">
              Created: {new Date(vehicle.createdAt).toLocaleDateString()}
            </p>
            <p className="text-gray-500 text-sm">
              Updated: {new Date(vehicle.updatedAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {/* Purchase Section */}
      {purchase && (
        <section className="bg-white shadow-sm rounded-xl p-6 mb-6 border-l-4 border-blue-500">
          <h2 className="text-xl font-semibold text-blue-700 mb-3">
            Purchase Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
            <p>
              <strong>Purchased By:</strong> {purchase.purchasedBy?.name}
            </p>
            <p>
              <strong>Total Purchase Price:</strong> ₹
              {purchase.totalPurchasePrice.toLocaleString()}
            </p>
            <p>
              <strong>Purchased From:</strong> {purchase.purchasedFrom.type}
            </p>
            {purchase.purchasedFrom.type === "bank" ? (
              <p>
                <strong>Bank:</strong>{" "}
                {purchase.purchasedFrom.bankDetails.bankName} (
                {purchase.purchasedFrom.bankDetails.branchName})
              </p>
            ) : (
              <p>
                <strong>From:</strong>{" "}
                {purchase.purchasedFrom.personDetails.name}
              </p>
            )}
          </div>

          {/* Purchase Payments */}
          <div className="mt-4">
            <h3 className="font-semibold text-gray-800 mb-2">
              Payment Details
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border">
                <thead className="bg-blue-50">
                  <tr>
                    <th className="p-2 text-left">Owner</th>
                    <th className="p-2 text-left">Amount (₹)</th>
                    <th className="p-2 text-left">Method</th>
                    <th className="p-2 text-left">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {purchase.purchasePayments.map((pay, i) => (
                    <tr key={i} className="border-t">
                      <td className="p-2">{pay.ownerId?.name}</td>
                      <td className="p-2 text-green-700 font-medium">
                        ₹{pay.amountPaid.toLocaleString()}
                      </td>
                      <td className="p-2 capitalize">{pay.paymentMethod}</td>
                      <td className="p-2">
                        {new Date(pay.paymentDate).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Expenses */}
          <div className="mt-4">
            <h3 className="font-semibold text-gray-800 mb-2">Expenses</h3>
            {purchase.expenses.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="p-2 text-left">Title</th>
                      <th className="p-2 text-left">Amount (₹)</th>
                      <th className="p-2 text-left">Done By</th>
                      <th className="p-2 text-left">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {purchase.expenses.map((ex, i) => (
                      <tr key={i} className="border-t">
                        <td className="p-2">{ex.title}</td>
                        <td className="p-2 text-orange-700 font-medium">
                          ₹{ex.amount.toLocaleString()}
                        </td>
                        <td className="p-2">{ex.expenseDoneByUser?.name}</td>
                        <td className="p-2">
                          {new Date(ex.expenseDate).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 italic">No expenses recorded.</p>
            )}
          </div>
        </section>
      )}

      {/* Sell Section */}
      {sell && (
        <section className="bg-white shadow-sm rounded-xl p-6 border-l-4 border-green-500">
          <h2 className="text-xl font-semibold text-green-700 mb-3">
            Sell Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
            <p>
              <strong>Sold By:</strong> {sell.soldBy?.name}
            </p>
            <p>
              <strong>Sold To:</strong> {sell.soldTo?.name}
            </p>
            <p>
              <strong>Sell Price:</strong> ₹{sell.sellPrice.toLocaleString()}
            </p>
            <p>
              <strong>Remaining Amount:</strong>{" "}
              <span className="text-red-600">
                ₹{sell.remainingAmount.toLocaleString()}
              </span>
            </p>
          </div>

          {/* Sell Payments */}
          <div className="mt-4">
            <h3 className="font-semibold text-gray-800 mb-2">
              Payments Received
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border">
                <thead className="bg-green-50">
                  <tr>
                    <th className="p-2 text-left">Amount (₹)</th>
                    <th className="p-2 text-left">Method</th>
                    <th className="p-2 text-left">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {sell.paymentDetails.map((pay, i) => (
                    <tr key={i} className="border-t">
                      <td className="p-2 text-green-700 font-medium">
                        ₹{pay.amountPaid.toLocaleString()}
                      </td>
                      <td className="p-2 capitalize">{pay.paymentMethod}</td>
                      <td className="p-2">
                        {new Date(pay.paymentDate).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default VehicleDetails;
