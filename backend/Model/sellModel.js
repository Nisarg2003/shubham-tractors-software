import mongoose from "mongoose";

const sellSchema = new mongoose.Schema(
  {
    vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle" },
    soldTo: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },
    soldBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    paymentDetails: [
      {
        amountPaid: { type: Number, required: true },
        paymentMethod: {
          type: String,
          enum: ["cash", "loan", "cheque", "RTGS"],
          default: "cash",
        },
        paymentDate: { type: Date, default: Date.now },
        paidTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      },
    ],

    sellPrice: { type: Number, required: true },
    remainingAmount: { type: Number, required: true },
    sellDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Sell = mongoose.model("Sell", sellSchema);
