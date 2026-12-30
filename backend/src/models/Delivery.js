import mongoose from "mongoose";

const deliverySchema = new mongoose.Schema(
  {
    subscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subscription",
      required: true,
      index: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    mealDescription: String,
    foodItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FoodItem",
      required: function () {
        return !this.mealDescription;
      },
    },
    occurrence: { type: String, unique: true, sparse: true },
    portions: { type: Number, min: 1, default: 1 },
    scheduledDate: {
      type: Date,
      required: true,
      index: true,
    },
    deliveryAddress: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["scheduled", "preparing", "out_for_delivery", "delivered", "cancelled"],
      default: "scheduled",
      index: true,
    },
    deliveredAt: {
      type: Date,
      default: null,
    },
    deliveryNotes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true },
);

deliverySchema.pre("save", function () {
  if (this.isModified("status") && this.status === "delivered") {
    this.deliveredAt = new Date();
  }
});

const Delivery = mongoose.model("Delivery", deliverySchema);

export default Delivery;
