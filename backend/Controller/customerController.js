import { Customer } from "../Model/customerModel.js";

export const createNewCustomer = async (req, res) => {
  try {
    const { name, email, contactNo, address } = req.body;

    if (!name || !contactNo || !address) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingCustomer = await Customer.findOne({
      $or: [{ email }, { contactNo }],
    });

    if (existingCustomer) {
      return res.status(400).json({
        message: "Customer with given email or contact number already exists",
      });
    }

    const newCustomer = await Customer.create({
      name,
      email,
      contactNo,
      address,
    });

    return res.status(201).json({
      message: "Customer created successfully",
      customer: newCustomer,
    });
  } catch (error) {
    console.error("Error creating customer:", error);
    return res
      .status(500)
      .json({ message: "Error creating customer", error: error.message });
  }
};

export const getAllCustomer = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    if (customers.length === 0) {
      return res.status(404).json({ message: "No customers found" });
    }
    return res.status(200).json({ customers });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Error fetching customers", error: error.message });
  }
};

export const getCustomerByContactNoOrEmail = async (req, res) => {
  try {
    const { contactNo, email } = req.body;
    const customer = await Customer.findOne({
      $or: [{ contactNo }, { email }],
    });
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }
    return res.status(200).json({ customer });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Error fetching customer", error: error.message });
  }
};
