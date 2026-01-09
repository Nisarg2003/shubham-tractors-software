import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import axios from "axios";

const SellVehicleModal = ({ vehicle, onClose, onVehicleSold }) => {
  const user = useSelector((state) => state.user.user); // dealer info

  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    soldTo: "",
    sellPrice: "",
  });

  const [paymentDetails, setPaymentDetails] = useState([
    { amountPaid: "", paymentMethod: "cash", paidTo: user?._id || "" },
  ]);

  const [remaining, setRemaining] = useState(0);
  const [newCustomer, setNewCustomer] = useState({
    name: "",
    contactNo: "",
    email: "",
    address: "",
  });
  const [addingCustomer, setAddingCustomer] = useState(false);

  // Fetch customers
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const { data } = await axios.get(
          "https://shubham-tractors.onrender.com/api/customer/getAllCustomers"
        );
        setCustomers(data.customers || []);
        setFilteredCustomers(data.customers || []);
      } catch (err) {
        console.error("Error fetching customers:", err);
      }
    };
    fetchCustomers();
  }, []);

  // Filter customers
  useEffect(() => {
    if (searchTerm) {
      const filtered = customers.filter((c) =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCustomers(filtered);
    } else {
      setFilteredCustomers(customers);
    }
  }, [searchTerm, customers]);

  // Calculate remaining amount
  useEffect(() => {
    const totalPaid = paymentDetails.reduce(
      (acc, p) => acc + Number(p.amountPaid || 0),
      0
    );
    setRemaining(Math.max(formData.sellPrice - totalPaid, 0));
  }, [paymentDetails, formData.sellPrice]);

  const handleAddPayment = () => {
    setPaymentDetails([
      ...paymentDetails,
      { amountPaid: "", paymentMethod: "cash" },
    ]);
  };

  const handleAddCustomer = async () => {
    if (!newCustomer.name || !newCustomer.contactNo || !newCustomer.address) {
      alert("All fields are required to add a customer.");
      return;
    }

    try {
      const { data } = await axios.post(
        "https://shubham-tractors.onrender.com/api/customer/createNewCustomer",
        newCustomer
      );
      setCustomers([...customers, data.customer]);
      setFilteredCustomers([...customers, data.customer]);
      setFormData({ ...formData, soldTo: data.customer._id });
      setAddingCustomer(false);
      alert("Customer added successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to add customer.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.soldTo || !formData.sellPrice) {
      alert("Please fill all required fields.");
      return;
    }

    try {
      const payload = {
        vehicleId: vehicle._id,
        soldTo: formData.soldTo,
        soldBy: user._id,
        sellPrice: Number(formData.sellPrice),
        paymentDetails: paymentDetails.map((p) => ({
          amountPaid: Number(p.amountPaid),
          paymentMethod: p.paymentMethod,
        })),
      };

      await axios.post(
        "https://shubham-tractors.onrender.com/api/vehicle/sellVehicle",
        payload
      );
      alert("Vehicle sold successfully!");
      onVehicleSold();
      onClose();
    } catch (err) {
      console.error(err);
      alert("Error selling vehicle!");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
      <div className="bg-white w-full max-w-3xl rounded-xl shadow-lg p-6 overflow-y-auto max-h-[90vh]">
        <div className="flex justify-between items-center border-b pb-2 mb-4">
          <h2 className="text-2xl font-bold text-blue-600">
            Sell Vehicle – {vehicle.make} {vehicle.model}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-500 text-2xl"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Sell Price (₹)
            </label>
            <input
              type="number"
              value={formData.sellPrice}
              onChange={(e) =>
                setFormData({ ...formData, sellPrice: e.target.value })
              }
              className="w-full border rounded-md p-2"
              required
            />
          </div>

          {/* Customer Selection */}

          <div>
            <label className="block text-sm font-medium mb-1">
              Select Customer
            </label>

            {formData.soldTo ? (
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-md shadow-sm border border-blue-300 mb-3 flex justify-between items-center">
                {(() => {
                  const selected = customers.find(
                    (c) => c._id === formData.soldTo
                  );
                  return (
                    <>
                      <div>
                        <h4 className="font-semibold text-blue-800">
                          {selected?.name}
                        </h4>
                        <p className="text-sm text-gray-600">
                          {selected?.email}
                        </p>
                        <p className="text-sm text-gray-600">
                          {selected?.contactNo}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, soldTo: "" })}
                        className="text-red-500 hover:text-red-600 font-semibold text-sm"
                      >
                        ✕ Cancel
                      </button>
                    </>
                  );
                })()}
              </div>
            ) : (
              <>
                <input
                  type="text"
                  placeholder="Search by name, email, or contact..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full border rounded-md p-2 mb-2"
                />

                <div className="max-h-48 overflow-y-auto border rounded-md shadow-inner">
                  {filteredCustomers.length ? (
                    filteredCustomers.map((c) => (
                      <div
                        key={c._id}
                        onClick={() =>
                          setFormData({ ...formData, soldTo: c._id })
                        }
                        className="p-3 cursor-pointer hover:bg-blue-100 border-b last:border-none transition"
                      >
                        <p className="font-semibold text-gray-800">{c.name}</p>
                        <p className="text-sm text-gray-600">{c.email}</p>
                        <p className="text-sm text-gray-600">{c.contactNo}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-3">
                      No customers found.
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setAddingCustomer(!addingCustomer)}
                  className="mt-2 text-blue-600 font-medium hover:text-blue-800"
                >
                  + Add New Customer
                </button>
              </>
            )}
          </div>

          {addingCustomer && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-3 rounded-md">
              <input
                type="text"
                placeholder="Name"
                value={newCustomer.name}
                onChange={(e) =>
                  setNewCustomer({ ...newCustomer, name: e.target.value })
                }
                className="border rounded-md p-2"
              />
              <input
                type="text"
                placeholder="Contact No"
                value={newCustomer.contactNo}
                onChange={(e) =>
                  setNewCustomer({ ...newCustomer, contactNo: e.target.value })
                }
                className="border rounded-md p-2"
              />
              {/* <input
                type="email"
                placeholder="Email"
                value={newCustomer.email}
                onChange={(e) =>
                  setNewCustomer({ ...newCustomer, email: e.target.value })
                }
                className="border rounded-md p-2"
              /> */}
              <input
                type="text"
                placeholder="Address"
                value={newCustomer.address}
                onChange={(e) =>
                  setNewCustomer({ ...newCustomer, address: e.target.value })
                }
                className="border rounded-md p-2"
              />

              <button
                type="button"
                onClick={handleAddCustomer}
                className="col-span-2 bg-green-600 hover:bg-green-700 text-white py-2 rounded-md font-semibold"
              >
                Save Customer
              </button>
            </div>
          )}

          {/* Payments Section */}
          <div className="border-t pt-4">
            <h3 className="font-semibold text-blue-600 mb-2 flex justify-between">
              Payment Details
              <button
                type="button"
                onClick={handleAddPayment}
                className="text-sm bg-blue-500 text-white px-3 py-1 rounded-md hover:bg-blue-600"
              >
                + Add Payment
              </button>
            </h3>

            {paymentDetails.map((field, index) => (
              <div
                key={index}
                className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2"
              >
                <input
                  type="number"
                  placeholder="Amount Paid"
                  value={field.amountPaid}
                  onChange={(e) => {
                    const newFields = [...paymentDetails];
                    newFields[index].amountPaid = e.target.value;
                    setPaymentDetails(newFields);
                  }}
                  className="border rounded-md p-2"
                  required
                />
                <select
                  value={field.paymentMethod}
                  onChange={(e) => {
                    const newFields = [...paymentDetails];
                    newFields[index].paymentMethod = e.target.value;
                    setPaymentDetails(newFields);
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
                  className="border rounded-md p-2 bg-gray-100 text-gray-600 cursor-not-allowed"
                  title="Expense recorded by logged-in user"
                />
              </div>
            ))}
          </div>

          {/* Remaining amount */}
          <div className="mt-2 text-right text-sm font-semibold">
            Remaining Amount: ₹{remaining.toLocaleString()}
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-md mt-4"
          >
            Confirm Sell
          </button>
        </form>
      </div>
    </div>
  );
};

export default SellVehicleModal;
