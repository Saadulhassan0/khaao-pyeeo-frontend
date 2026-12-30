import mongoose from "mongoose";

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const mealScheduleEntrySchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: weekdays,
      required: true,
    },
    meal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FoodItem",
      required: true,
    },
  },
  { _id: false },
);

const menuSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    mealSchedule: {
      type: [mealScheduleEntrySchema],
      default: [],
    },
    items: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "FoodItem",
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Menu", menuSchema);
