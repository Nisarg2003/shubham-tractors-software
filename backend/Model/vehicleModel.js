import mongoose from "mongoose";

const vehicleSchema = new mongoose.Schema(
  {
    make: { type: String, required: true },
    model: { type: String, required: true },
    year: { type: Number, required: true },
    registrationNumber: { type: String, unique: true, required: true },
    status: { type: String, enum: ["available", "sold"], default: "available" },
    category: {
      type: String,
      enum: ["car", "two-wheeler", "tractor", "other"],
      required: true,
    },

    purchaseId: { type: mongoose.Schema.Types.ObjectId, ref: "Purchase" },
    sellId: { type: mongoose.Schema.Types.ObjectId, ref: "Sell" },
  },
  { timestamps: true }
);

export const Vehicle = mongoose.model("Vehicle", vehicleSchema);
