import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    openBooking: { type: String, unique: true, sparse: true },
    bookingReference: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      default: null,
    },
    subscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subscription",
      default: null,
    },
    amount: {
      type: Number,
      min: 0,
      default: null,
    },
    paymentMethod: {
      type: String,
      enum: ["Bank Transfer", "JazzCash", "Easypaisa"],
      default: "Bank Transfer",
      required: true,
    },
    transactionReference: {
      type: String,
      required: true,
      trim: true,
    },
    paymentProof: {
      name: { type: String, trim: true },
      type: { type: String, trim: true },
      dataUrl: { type: String },
    },
    verificationStatus: {
      type: String,
      enum: ["Pending", "Verified", "Rejected"],
      default: "Pending",
      index: true,
    },
    adminNote: {
      type: String,
      trim: true,
      default: "",
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Payment", paymentSchema);
