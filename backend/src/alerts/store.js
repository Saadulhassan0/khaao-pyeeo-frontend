import mongoose from "mongoose";
import { EventEmitter } from "node:events";
const { Schema } = mongoose;
// Require an explicit dashboard opt-in after upgrading a paused installation.
export const whatsappEnabled = (options) => Boolean(options?.whatsapp && options.whatsappSince);
export const configured = () =>
  ["WA_ACCESS_TOKEN", "WA_PHONE_NUMBER_ID", "WA_GRAPH_VERSION", "WA_TEMPLATE_NAME"]
    .every((key) => process.env[key]?.trim());
const alertSchema = new Schema(
  {
    recipient: { type: Schema.Types.ObjectId, required: true },
    title: String,
    message: String,
    path: String,
    read: { type: Boolean, default: false },
    kind: String,
  },
  { timestamps: true },
);
alertSchema.index({ recipient: 1, createdAt: -1 });
alertSchema.index({ recipient: 1, read: 1 });
export const Alert = mongoose.model("Alert", alertSchema);
export const Job = mongoose.model(
  "AlertJob",
  new Schema(
    {
      channel: String,
      topic: String,
      title: String,
      message: String,
      path: String,
      email: String,
      adminId: Schema.Types.ObjectId,
      security: Boolean,
      chat: String,
      action: String,
      values: [String],
      state: { type: String, default: "pending" },
      attempts: { type: Number, default: 0 },
      due: { type: Date, default: Date.now },
      lastError: String,
      purge: { type: Date, expires: 0 },
    },
    { timestamps: true },
  ).index({ state: 1, due: 1 }),
);
export const Options = mongoose.model(
  "AlertOptions",
  new Schema({
    key: { type: String, unique: true },
    email: { type: Boolean, default: true },
    whatsappSince: Date,
    whatsapp: { type: Boolean, default: false },
    topics: { type: [String], default: ["customization"] },
  }),
);
export const signals = new EventEmitter();
signals.setMaxListeners(0);
export const topics = [
  "customization",
  "subscriptions",
  "complaints",
  "payments",
  "bookings",
  "registration",
  "deliveries",
];
