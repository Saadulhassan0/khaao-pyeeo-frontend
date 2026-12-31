import mongoose from "mongoose";

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const orderItemSchema = new mongoose.Schema(
  {
    itemType: {
      type: String,
      enum: ["food", "plan", "custom"],
      required: true,
    },
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    discountPercentage: Number,
    lineTotal: {
      type: Number,
      required: true,
      min: 0,
    },
    duration: {
      type: String,
      enum: ["weekly", "monthly", "one_time"],
      default: "one_time",
    },
    mealSchedule: [
      {
        day: {
          type: String,
          enum: weekdays,
        },
        week: Number,
        description: String,
        meal: String,
      },
    ],
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    reference: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: "An order must contain at least one item.",
      },
    },
    contact: { name: String, email: String, phone: String },
    deliveryAddress: {
      type: String,
      required: true,
      trim: true,
    },
    customerNotes: {
      type: String,
      default: "",
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    deliveryFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "PKR",
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "preparing", "completed", "cancelled"],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "pending", "paid", "rejected", "refunded"],
      default: "unpaid",
    },
  },
  { timestamps: true },
);

export default mongoose.model("Order", orderSchema);
