import React, { useState, useEffect } from "react";
import axios from "axios";
import { useSelector } from "react-redux";

const AddExpenseModal = ({ vehicle, onClose, onUpdated }) => {
  const user = useSelector((state) => state.user.user);

  const [expenses, setExpenses] = useState([
    { title: "", amount: "", notes: "", expenseDoneByUser: "" },
  ]);

  useEffect(() => {
    if (user && user._id) {
      setExpenses([
        { title: "", amount: "", notes: "", expenseDoneByUser: user._id },
      ]);
    }
  }, [user]);

  const handleAddField = () => {
    setExpenses([
      ...expenses,
      { title: "", amount: "", notes: "", expenseDoneByUser: user?._id || "" },
    ]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(
        `https://shubham-tractors.onrender.com/api/vehicle/addExpenseToVehicle/${vehicle._id}`,
        { newExpense: expenses }
      );
      alert("Expense details added successfully!");
      if (typeof onUpdated === "function") onUpdated();
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to add expense details.");
    }
  };

  if (!user) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()} // prevent click close
      >
        <div className="flex justify-between items-center border-b pb-2 mb-4">
          <h2 className="text-xl font-bold text-purple-600">
            Add Purchase Expenses
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-500 text-2xl"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {expenses.map((exp, index) => (
            <div
              key={index}
              className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center"
            >
              <input
                type="text"
                placeholder="Title"
                value={exp.title}
                onChange={(e) => {
                  const newFields = [...expenses];
                  newFields[index].title = e.target.value;
                  setExpenses(newFields);
                }}
                className="border rounded-md p-2"
                required
              />

              <input
                type="number"
                placeholder="Amount"
                value={exp.amount}
                onChange={(e) => {
                  const newFields = [...expenses];
                  newFields[index].amount = e.target.value;
                  setExpenses(newFields);
                }}
                className="border rounded-md p-2"
                required
              />

              <input
                type="text"
                value={user?.name || ""}
                readOnly
                className="border rounded-md p-2 bg-gray-100 text-gray-600 cursor-not-allowed"
                title="Expense recorded by logged-in user"
              />

              <input
                type="text"
                placeholder="Notes"
                value={exp.notes}
                onChange={(e) => {
                  const newFields = [...expenses];
                  newFields[index].notes = e.target.value;
                  setExpenses(newFields);
                }}
                className="border rounded-md p-2"
              />
            </div>
          ))}

          <button
            type="button"
            onClick={handleAddField}
            className="bg-purple-500 hover:bg-purple-600 text-white px-3 py-1 rounded-md mt-2"
          >
            + Add Another Expense
          </button>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-md mt-4"
          >
            Save Expenses
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddExpenseModal;
