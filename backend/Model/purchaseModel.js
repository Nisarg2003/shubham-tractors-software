import mongoose from "mongoose";

const purchaseSchema = new mongoose.Schema(
  {
    vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle" },
    purchasedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    purchaseDate: { type: Date, default: Date.now },
    totalPurchasePrice: { type: Number, required: true },

    purchasedFrom: {
      type: {
        type: String,
        enum: ["bank", "customer", "broker"],
        required: true,
      },
      bankDetails: {
        bankName: String,
        branchName: String,
      },
      personDetails: {
        name: String,
        contactNo: String,
      },
    },

    purchasePayments: [
      {
        ownerId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        amountPaid: { type: Number, required: true },
        paymentMethod: {
          type: String,
          enum: ["cash", "bank", "cheque", "online"],
          default: "cash",
        },
        paymentDate: { type: Date, default: Date.now },
      },
    ],

    expenses: [
      {
        title: { type: String, required: true },
        amount: { type: Number, required: true },
        expenseDate: { type: Date, default: Date.now },
        expenseDoneByUser: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        notes: String,
      },
    ],
  },
  { timestamps: true }
);

export const Purchase = mongoose.model("Purchase", purchaseSchema);
