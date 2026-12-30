import mongoose from "mongoose";

const emailSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "primary",
      unique: true,
      immutable: true,
    },
    enabled: {
      type: Boolean,
      default: false,
    },
    senderName: {
      type: String,
      default: "KHAAO PYEEO",
      trim: true,
    },
    senderEmail: {
      type: String,
      default: "khaaopyeeo@gmail.com",
      lowercase: true,
      trim: true,
    },
    host: {
      type: String,
      default: "smtp.gmail.com",
      trim: true,
    },
    port: {
      type: Number,
      default: 587,
      min: 1,
      max: 65535,
    },
    secure: {
      type: Boolean,
      default: false,
    },
    username: {
      type: String,
      default: "",
      trim: true,
    },
    encryptedPassword: {
      type: String,
      default: "",
      select: false,
    },
  },
  { timestamps: true },
);

const EmailSetting = mongoose.model("EmailSetting", emailSettingSchema);

export default EmailSetting;
