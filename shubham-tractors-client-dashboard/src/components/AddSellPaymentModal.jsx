import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";

const AddSellPaymentModal = ({ vehicle, onClose, onUpdated }) => {
  const user = useSelector((state) => state.user.user); // Logged-in user

  const [payments, setPayments] = useState([
    {
      amountPaid: "",
      paymentMethod: "cash",
      paidTo: user?._id || "",
    },
  ]);

  const handleAddField = () => {
    setPayments([
      ...payments,
      {
        amountPaid: "",
        paymentMethod: "cash",
        paidTo: user?._id || "",
      },
    ]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.put(
        `https://shubham-tractors.onrender.com/api/vehicle/addSellPayments/${vehicle._id}`,
        { sellPayments: payments }
      );
      alert("Sell payment details added successfully!");
      if (typeof onUpdated === "function") {
        onUpdated();
      }
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to add sell payment details.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b pb-2 mb-4">
          <h2 className="text-xl font-bold text-indigo-600">
            Add Sell Payment Details
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-500 text-2xl"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {payments.map((p, index) => (
            <div
              key={index}
              className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center"
            >
              <input
                type="number"
                placeholder="Amount Paid"
                value={p.amountPaid}
                onChange={(e) => {
                  const newFields = [...payments];
                  newFields[index].amountPaid = e.target.value;
                  setPayments(newFields);
                }}
                className="border rounded-md p-2"
                required
              />

              <select
                value={p.paymentMethod}
                onChange={(e) => {
                  const newFields = [...payments];
                  newFields[index].paymentMethod = e.target.value;
                  setPayments(newFields);
                }}
                className="border rounded-md p-2"
              >
                <option value="cash">Cash</option>
                <option value="loan">Loan</option>
                <option value="cheque">Cheque</option>
                <option value="RTGS">RTGS</option>
              </select>

              <input
                type="text"
                value={user?.name || ""}
                readOnly
                className="border rounded-md p-2 bg-gray-100 text-gray-500 cursor-not-allowed"
                title="Payment received by logged-in user"
              />
            </div>
          ))}

          <button
            type="button"
            onClick={handleAddField}
            className="bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1 rounded-md mt-2"
          >
            + Add Another Payment
          </button>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-md mt-4"
          >
            Save Sell Payments
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddSellPaymentModal;
