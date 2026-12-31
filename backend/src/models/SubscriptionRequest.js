import mongoose from "mongoose";

const subscriptionRequestSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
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
    representativeName: String,
    headcount: { type: Number, min: 3 },
    subscriptionType: {
      type: String,
      enum: ["predefined", "custom"],
      required: true,
    },
    planName: {
      type: String,
      trim: true,
    },
    menu: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Menu",
      default: null,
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
    estimatedPrice: {
      type: Number,
      min: 0,
      required: true,
    },
    quotedPrice: { type: Number, min: 0 },
    customerNotes: String,
    status: {
      type: String,
      enum: ["pending", "quoted", "accepted", "rejected", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true },
);

const SubscriptionRequest = mongoose.model("SubscriptionRequest", subscriptionRequestSchema);

export default SubscriptionRequest;
