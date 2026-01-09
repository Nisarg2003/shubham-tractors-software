import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";

const AddVehicleModal = ({ isOpen, onClose, onVehicleAdded }) => {
  const user = useSelector((state) => state.user.user);

  const [formData, setFormData] = useState({
    make: "",
    model: "",
    year: "",
    registrationNumber: "",
    category: "",
    status: "available",
    totalPurchasePrice: "",
    purchasedFromType: "",
    bankName: "",
    branchName: "",
    personName: "",
    contactNo: "",
  });

  const [paymentFields, setPaymentFields] = useState([]);
  const [expenseFields, setExpenseFields] = useState([]);
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  const categoryMakes = {
    tractor: [
      "Mahindra",
      "Farmtrac",
      "PowerTrac",
      "Swaraj",
      "New Holland",
      "John Deere",
      "Sonalika",
      "Massey Ferguson",
      "Eicher",
      "Kartar",
      "Kubota",
      "Solis",
      "Captain",
      "VST",
      "Preet",
      "ACE",
      "Trakstar",
      "Indofarm",
    ],
    car: ["Hyundai", "Toyota", "Mahindra", "Tata", "VW", "Skoda"],
    "two-wheeler": ["Honda", "Bajaj", "Yamaha"],
  };

  useEffect(() => {
    if (isOpen) {
      const fetchUsers = async () => {
        try {
          const { data } = await axios.get(
            "https://shubham-tractors.onrender.com/api/user/getAllUsers"
          );
          setUsers(data.users || []);
        } catch (error) {
          console.error("Failed to fetch users:", error);
        } finally {
          setLoadingUsers(false);
        }
      };
      fetchUsers();
    }
  }, [isOpen]);

  const handleAddPayment = () => {
    setPaymentFields([
      ...paymentFields,
      { ownerId: "", amountPaid: "", paymentMethod: "cash" },
    ]);
  };

  const handleAddExpense = () => {
    setExpenseFields([...expenseFields, { title: "", amount: "", notes: "" }]);
  };

  const resetForm = () => {
    setFormData({
      make: "",
      model: "",
      year: "",
      registrationNumber: "",
      category: "",
      status: "available",
      totalPurchasePrice: "",
      purchasedFromType: "",
      bankName: "",
      branchName: "",
      personName: "",
      contactNo: "",
    });
    setPaymentFields([]);
    setExpenseFields([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      make: formData.make,
      model: formData.model,
      year: formData.year,
      registrationNumber: formData.registrationNumber,
      category: formData.category,
      status: formData.status,
      totalPurchasePrice: formData.totalPurchasePrice,
      purchasedBy: user?._id,
      purchasedFrom: {
        type: formData.purchasedFromType,
        bankDetails:
          formData.purchasedFromType === "bank"
            ? { bankName: formData.bankName, branchName: formData.branchName }
            : undefined,
        personDetails:
          formData.purchasedFromType !== "bank"
            ? { name: formData.personName, contactNo: formData.contactNo }
            : undefined,
      },
      purchasePayments: paymentFields,
      expenses: expenseFields,
    };

    try {
      await axios.post(
        "https://shubham-tractors.onrender.com/api/vehicle/purchaseNewVehicle",
        payload
      );
      onVehicleAdded();
      resetForm();
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to add vehicle. Please check your inputs.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-lg p-6 overflow-y-auto max-h-[90vh]">
        <div className="flex justify-between items-center border-b pb-2 mb-4">
          <h2 className="text-2xl font-bold text-blue-600">Add New Vehicle</h2>
          <button
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="text-gray-500 hover:text-red-500 text-2xl"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* VEHICLE DETAILS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Category */}
            <div>
              <label className="block text-sm font-medium">Category</label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    category: e.target.value,
                    make: "",
                  })
                }
                className="w-full border rounded-md p-2 mt-1"
                required
              >
                <option value="">Select Category</option>
                <option value="car">Car</option>
                <option value="two-wheeler">Two-Wheeler</option>
                <option value="tractor">Tractor</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* Make */}
            <div>
              <label className="block text-sm font-medium">Make</label>
              {formData.category && formData.category !== "other" ? (
                <select
                  value={formData.make}
                  onChange={(e) =>
                    setFormData({ ...formData, make: e.target.value })
                  }
                  className="w-full border rounded-md p-2 mt-1"
                  required
                >
                  <option value="">Select Make</option>
                  {categoryMakes[formData.category]?.map((make) => (
                    <option key={make} value={make}>
                      {make}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="Enter Make"
                  value={formData.make}
                  onChange={(e) =>
                    setFormData({ ...formData, make: e.target.value })
                  }
                  className="w-full border rounded-md p-2 mt-1"
                  required
                />
              )}
            </div>

            {/* Model */}
            <input
              type="text"
              placeholder="Model"
              value={formData.model}
              onChange={(e) =>
                setFormData({ ...formData, model: e.target.value })
              }
              className="border rounded-md p-2 w-full"
              required
            />

            {/* Year */}
            <input
              type="number"
              placeholder="Year"
              value={formData.year}
              onChange={(e) =>
                setFormData({ ...formData, year: e.target.value })
              }
              className="border rounded-md p-2 w-full"
              required
            />

            {/* Registration */}
            <input
              type="text"
              placeholder="Registration Number"
              value={formData.registrationNumber}
              onChange={(e) =>
                setFormData({ ...formData, registrationNumber: e.target.value })
              }
              className="border rounded-md p-2 w-full md:col-span-2"
              required
            />
          </div>

          {/* PURCHASE DETAILS */}
          <div className="border-t pt-4">
            <h3 className="font-semibold text-blue-600 mb-2">
              Purchase Details
            </h3>
            <input
              type="number"
              placeholder="Total Purchase Price"
              value={formData.totalPurchasePrice}
              onChange={(e) =>
                setFormData({ ...formData, totalPurchasePrice: e.target.value })
              }
              className="border rounded-md p-2 w-full mb-3"
              required
            />

            <select
              value={formData.purchasedFromType}
              onChange={(e) =>
                setFormData({ ...formData, purchasedFromType: e.target.value })
              }
              className="border rounded-md p-2 w-full"
              required
            >
              <option value="">Purchased From</option>
              <option value="bank">Bank</option>
              <option value="customer">Customer</option>
              <option value="broker">Broker</option>
            </select>

            {formData.purchasedFromType === "bank" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                <input
                  type="text"
                  placeholder="Bank Name"
                  value={formData.bankName}
                  onChange={(e) =>
                    setFormData({ ...formData, bankName: e.target.value })
                  }
                  className="border rounded-md p-2"
                  required
                />
                <input
                  type="text"
                  placeholder="Branch Name"
                  value={formData.branchName}
                  onChange={(e) =>
                    setFormData({ ...formData, branchName: e.target.value })
                  }
                  className="border rounded-md p-2"
                  required
                />
              </div>
            )}

            {(formData.purchasedFromType === "customer" ||
              formData.purchasedFromType === "broker") && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                <input
                  type="text"
                  placeholder="Name"
                  value={formData.personName}
                  onChange={(e) =>
                    setFormData({ ...formData, personName: e.target.value })
                  }
                  className="border rounded-md p-2"
                  required
                />
                <input
                  type="text"
                  placeholder="Contact No"
                  value={formData.contactNo}
                  onChange={(e) =>
                    setFormData({ ...formData, contactNo: e.target.value })
                  }
                  className="border rounded-md p-2"
                  required
                />
              </div>
            )}
          </div>

          {/* PAYMENTS */}
          <div className="border-t pt-4">
            <h3 className="font-semibold text-blue-600 mb-2 flex justify-between items-center">
              Payments
              <button
                type="button"
                onClick={handleAddPayment}
                className="text-sm bg-blue-500 text-white px-3 py-1 rounded-md hover:bg-blue-600"
              >
                + Add Payment
              </button>
            </h3>
            {paymentFields.map((field, index) => (
              <div
                key={index}
                className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-2"
              >
                <select
                  value={field.ownerId}
                  onChange={(e) => {
                    const newFields = [...paymentFields];
                    newFields[index].ownerId = e.target.value;
                    setPaymentFields(newFields);
                  }}
                  className="border rounded-md p-2"
                >
                  <option value="">Select Dealer</option>
                  {users.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.userId})
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  placeholder="Amount"
                  value={field.amountPaid}
                  onChange={(e) => {
                    const newFields = [...paymentFields];
                    newFields[index].amountPaid = e.target.value;
                    setPaymentFields(newFields);
                  }}
                  className="border rounded-md p-2"
                />
                <select
                  value={field.paymentMethod}
                  onChange={(e) => {
                    const newFields = [...paymentFields];
                    newFields[index].paymentMethod = e.target.value;
                    setPaymentFields(newFields);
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
          </div>

          {/* EXPENSES */}
          <div className="border-t pt-4">
            <h3 className="font-semibold text-blue-600 mb-2 flex justify-between items-center">
              Expenses
              <button
                type="button"
                onClick={handleAddExpense}
                className="text-sm bg-blue-500 text-white px-3 py-1 rounded-md hover:bg-blue-600"
              >
                + Add Expense
              </button>
            </h3>
            {expenseFields.map((field, index) => (
              <div
                key={index}
                className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-2"
              >
                <input
                  type="text"
                  placeholder="Title"
                  value={field.title}
                  onChange={(e) => {
                    const newFields = [...expenseFields];
                    newFields[index].title = e.target.value;
                    setExpenseFields(newFields);
                  }}
                  className="border rounded-md p-2"
                />
                <input
                  type="number"
                  placeholder="Amount"
                  value={field.amount}
                  onChange={(e) => {
                    const newFields = [...expenseFields];
                    newFields[index].amount = e.target.value;
                    setExpenseFields(newFields);
                  }}
                  className="border rounded-md p-2"
                />

                <select
                  value={field.expenseDoneByUser}
                  onChange={(e) => {
                    const newFields = [...expenseFields];
                    newFields[index].expenseDoneByUser = e.target.value;
                    setExpenseFields(newFields);
                  }}
                  className="border rounded-md p-2"
                >
                  <option value="">Select Dealer</option>
                  {users.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.userId})
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  placeholder="Notes"
                  value={field.notes}
                  onChange={(e) => {
                    const newFields = [...expenseFields];
                    newFields[index].notes = e.target.value;
                    setExpenseFields(newFields);
                  }}
                  className="border rounded-md p-2"
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white font-semibold py-2 rounded-md mt-4 hover:bg-blue-700"
          >
            Save Vehicle
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddVehicleModal;
