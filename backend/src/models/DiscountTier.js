import mongoose from "mongoose";

const discountTierSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    minHeadcount: {
      type: Number,
      required: true,
      min: 3,
    },
    maxHeadcount: {
      type: Number,
      default: null,
      min: 3,
    },
    discount: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

discountTierSchema.index({ minHeadcount: 1, maxHeadcount: 1 });

export default mongoose.model("DiscountTier", discountTierSchema);
