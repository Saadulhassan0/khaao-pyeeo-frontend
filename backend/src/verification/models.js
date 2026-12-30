import mongoose from "mongoose";
const { Schema } = mongoose;
// Pending credentials never authenticate as application sessions. MongoDB purges abandoned attempts.
export const Flow = mongoose.model(
  "VerificationFlow",
  new Schema({
    _id: String,
    mode: String,
    step: String,
    account: Schema.Types.ObjectId,
    version: Number,
    profile: Schema.Types.Mixed,
    provider: String,
    challenge: String,
    signature: String,
    expires: Date,
    tries: Number,
    ready: Boolean,
    until: { type: Date, expires: 0, required: true },
  }),
);
export const Quota = mongoose.model(
  "VerificationQuota",
  new Schema({
    _id: String,
    hits: Number,
    until: { type: Date, expires: 0 },
  }),
);
