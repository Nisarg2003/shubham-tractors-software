import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    contactNo: { type: Number, required: true, unique: true },
    email: { type: String, unique: true },
    address: { type: String, required: true },
  },
  { timestamps: true }
);

export const Customer = mongoose.model("Customer", customerSchema);
