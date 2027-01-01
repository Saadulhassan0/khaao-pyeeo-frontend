import { invalidateOnWrite } from "../services/publicCache.js";
import mongoose from "mongoose";

const planSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    features: {
      type: String,
      default: "",
    },
    meals: {
      type: String,
      default: "",
    },
    cover: { type: String, default: "", maxlength: 1450000 },
    schedule: [{
      _id: false,
      week: { type: Number, required: true, min: 1, max: 4 },
      day: { type: String, required: true },
      meal: { type: mongoose.Schema.Types.ObjectId, ref: "FoodItem", required: true },
    }],
    weeklyPrice: {
      type: Number,
      min: 0,
      default: null,
    },
    monthlyPrice: {
      type: Number,
      min: 0,
      default: null,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

invalidateOnWrite(planSchema, "plans");
export default mongoose.model("Plan", planSchema);
