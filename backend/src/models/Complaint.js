import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    customerType: {
      type: String,
      enum: ["individual", "corporate"],
      default: "individual",
      required: true,
    },

    companyName: {
      type: String,
      trim: true,
      default: "",
    },

    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    category: {
      type: String,
      enum: [
        "general",
        "food_quality",
        "delivery",
        "missing_item",
        "payment",
        "subscription",
        "other",
      ],
      required: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },

    referenceId: {
      type: String,
      trim: true,
      default: "",
      maxlength: 100,
    },

    status: {
      type: String,
      enum: ["open", "in_progress", "resolved", "closed"],
      default: "open",
      index: true,
    },

    replies: [{ sender: String, text: String, at: { type: Date, default: Date.now } }],
    adminResponse: {
      type: String,
      trim: true,
      default: "",
      maxlength: 3000,
    },

    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

const Complaint = mongoose.model("Complaint", complaintSchema);

export default Complaint;
