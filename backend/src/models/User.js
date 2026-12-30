import mongoose from "mongoose";

const corporateProfileSchema = new mongoose.Schema(
  {
    companyName: { type: String, trim: true },
    representativeName: { type: String, trim: true },
    contactNumber: { type: String, trim: true },
    companyAddress: { type: String, trim: true },
    headcount: { type: Number, min: 3 },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, required: true, unique: true, trim: true },
    sessionVersion: { type: Number, default: 0 },
    password: { type: String, select: false },
    googleId: { type: String, sparse: true, unique: true },
    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },
    accountType: {
      type: String,
      enum: ["individual", "corporate"],
      default: "individual",
    },
    companyNameKey: {
      type: String,
      unique: true,
      sparse: true,
      select: false,
    },
    corporateProfile: {
      type: corporateProfileSchema,
      default: undefined,
    },
    profileImage: { type: String, default: "" },
    isEmailVerified: { type: Boolean, default: false },
    isPhoneVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

userSchema.set("toJSON", {
  transform(_doc, value) {
    delete value.password;
    delete value.companyNameKey;
    delete value.googleId;
    delete value.__v;
    return value;
  },
});

export default mongoose.model("User", userSchema);
