import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    request: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubscriptionRequest",
      required: true,
      unique: true,
    },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
    sourceKey: { type: String, unique: true, sparse: true },
    portions: { type: Number, min: 1, default: 1 },
    customerType: {
      type: String,
      enum: ["individual", "corporate"],
      required: true,
    },
    companyName: String,
    headcount: Number,
    subscriptionType: {
      type: String,
      enum: ["predefined", "custom"],
      required: true,
    },
    planName: {
      type: String,
      trim: true,
    },
    duration: {
      type: String,
      enum: ["weekly", "monthly"],
      required: true,
    },
    selectedMeals: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "FoodItem",
      },
    ],
    mealSchedule: [
      {
        week: Number,
        day: String,
        description: { type: String, trim: true, maxlength: 300 },
        meal: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "FoodItem",
        },
      },
    ],
    deliveryAddress: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      min: 0,
      required: true,
    },
    startDate: {
      type: Date,
      default: null,
    },
    endDate: {
      type: Date,
      default: null,
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Verified", "Rejected"],
      default: "Pending",
    },
    bookingReference: {
      type: String,
      trim: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "active", "paused", "completed", "cancelled", "expired"],
      default: "pending",
    },
    expiredAt: {
      type: Date,
      default: null,
    },
    reactivatedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

const Subscription = mongoose.model("Subscription", subscriptionSchema);

export default Subscription;
