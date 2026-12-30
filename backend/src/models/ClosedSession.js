import mongoose from "mongoose";
export default mongoose.model(
  "ClosedSession",
  new mongoose.Schema({
    _id: String,
    expiresAt: { type: Date, expires: 0, required: true },
  }),
);
