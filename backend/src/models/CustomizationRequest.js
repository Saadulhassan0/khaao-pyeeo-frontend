import mongoose from "mongoose";

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const customizationRequestSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reference: { type: String, unique: true, sparse: true },
    submitKey: { type: String, unique: true, sparse: true },
    adminResponse: { type: String, maxlength: 1800, default: "" },
    customerType: {
      type: String,
      enum: ["individual", "corporate"],
      default: "individual",
    },
    companyName: {
      type: String,
      default: "",
      trim: true,
    },
    duration: {
      type: String,
      enum: ["weekly", "monthly"],
      default: "weekly",
    },
    mealSchedule: [
      {
        day: {
          type: String,
          enum: weekdays,
          required: true,
        },
        description: { type: String, trim: true, maxlength: 300 },
        meal: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "FoodItem",
          required: function () {
            return !this.description;
          },
        },
      },
    ],
    deliveryAddress: {
      type: String,
      required: true,
      trim: true,
    },
    headcount: {
      type: Number,
      min: 1,
      default: 1,
    },
    estimatedPrice: {
      type: Number,
      min: 0,
      default: null,
    },
    quotedPrice: {
      type: Number,
      min: 0,
      default: null,
    },
    customerNotes: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["pending", "quoted", "changes", "accepted", "rejected", "cancelled"],
      default: "pending",
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

customizationRequestSchema
  .path("mealSchedule")
  .validate(
    (schedule) =>
      Array.isArray(schedule) &&
      schedule.length === 5 &&
      new Set(schedule.map((entry) => entry.day)).size === 5 &&
      weekdays.every((day) => schedule.some((entry) => entry.day === day)),
    "Exactly one meal for each weekday is required.",
  );

export default mongoose.model("CustomizationRequest", customizationRequestSchema);
