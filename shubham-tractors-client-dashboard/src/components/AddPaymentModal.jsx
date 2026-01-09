import React, { useState, useEffect } from "react";
import axios from "axios";
import { useSelector } from "react-redux";

const AddPaymentModal = ({ vehicle, onClose, onUpdated }) => {
  const user = useSelector((state) => state.user.user);
  const [payments, setPayments] = useState([
    { ownerId: "", amountPaid: "", paymentMethod: "cash" },
  ]);

  useEffect(() => {
    if (user && user._id) {
      setPayments([
        { ownerId: user._id, amountPaid: "", paymentMethod: "cash" },
      ]);
    }
  }, [user]);

  const handleAddField = () => {
    setPayments([
      ...payments,
      { ownerId: user?._id || "", amountPaid: "", paymentMethod: "cash" },
    ]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(
        `https://shubham-tractors.onrender.com/api/vehicle/addPurchasePayments/${vehicle._id}`,
        { newPayment: payments }
      );
      alert("Payment details added successfully!");
      if (typeof onUpdated === "function") {
        onUpdated();
      }
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to add payment details.");
    }
  };

  if (!user) return null; // wait for user to load

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b pb-2 mb-4">
          <h2 className="text-xl font-bold text-blue-600">
            Add Purchase Payments
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-500 text-2xl"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {payments.map((payment, index) => (
            <div
              key={index}
              className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center"
            >
              {/* Readonly Logged-in User */}
              <input
                type="text"
                value={user?.name || ""}
                readOnly
                className="border rounded-md p-2 bg-gray-100 text-gray-600 cursor-not-allowed"
                title="Payment done by logged-in user"
              />

              {/* Amount */}
              <input
                type="number"
                placeholder="Amount Paid"
                value={payment.amountPaid}
                onChange={(e) => {
                  const newFields = [...payments];
                  newFields[index].amountPaid = e.target.value;
                  setPayments(newFields);
                }}
                className="border rounded-md p-2"
                required
              />

              {/* Payment Method */}
              <select
                value={payment.paymentMethod}
                onChange={(e) => {
                  const newFields = [...payments];
                  newFields[index].paymentMethod = e.target.value;
                  setPayments(newFields);
                }}
                className="border rounded-md p-2"
              >
                <option value="cash">Cash</option>
                <option value="bank">Bank</option>
                <option value="cheque">Cheque</option>
                <option value="online">Online</option>
              </select>
            </div>
          ))}

          <button
            type="button"
            onClick={handleAddField}
            className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-md mt-2"
          >
            + Add Another Payment
          </button>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-md mt-4"
          >
            Save Payments
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddPaymentModal;
