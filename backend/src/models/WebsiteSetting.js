import { invalidateOnWrite } from "../services/publicCache.js";
import mongoose from "mongoose";

const footerSectionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, trim: true, required: true },
    content: { type: String, trim: true, default: "" },
    order: { type: Number, default: 0 },
  },
  { _id: false },
);

const socialLinkSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, trim: true, required: true },
    url: { type: String, trim: true, required: true },
  },
  { _id: false },
);

const websiteSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "public",
      unique: true,
      immutable: true,
    },
    landing: { type: mongoose.Schema.Types.Mixed, default: {} },
    businessName: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    whatsapp: { type: String, default: "" },
    websiteTitle: { type: String, default: "KHAAO PYEEO" },
    tagline: { type: String, default: "Bhook Lagi? Khaao Pyeeo!" },
    brandName: { type: String, default: "KHAAO PYEEO" },
    primaryColor: { type: String, default: "#843f23" },
    secondaryColor: { type: String, default: "#fff4e7" },
    aboutContent: { type: String, default: "" },
    homeContent: { type: String, default: "" },
    heroTitle: {
      type: String,
      default: "Delicious Homemade Food Delivered to You",
    },
    heroDescription: {
      type: String,
      default: "Homemade meal subscriptions for offices, students and teams.",
    },
    plansHeading: {
      type: String,
      default: "Explore Our Meal Plans",
    },
    plansDescription: {
      type: String,
      default: "Choose the subscription that suits your needs.",
    },
    howHeading: { type: String, default: "How It Works" },
    benefitsHeading: {
      type: String,
      default: "Why Choose KHAAO PYEEO?",
    },
    jazzcashAccountTitle: { type: String, default: "" },
    jazzcashAccountNumber: { type: String, default: "" },
    easypaisaAccountTitle: { type: String, default: "" },
    easypaisaAccountNumber: { type: String, default: "" },
    bankAccountTitle: { type: String, default: "" },
    bankAccountNumber: { type: String, default: "" },
    bankName: { type: String, default: "" },
    bankIban: { type: String, default: "" },
    footerSections: {
      type: [footerSectionSchema],
      default: [],
    },
    socialLinks: {
      type: [socialLinkSchema],
      default: [],
    },
    footerClosing: {
      type: String,
      default: "Good Food. Homemade Feel. Happy Meals.",
    },
  },
  {
    timestamps: true,
    minimize: false,
  },
);

invalidateOnWrite(websiteSettingSchema, "settings");
export default mongoose.model("WebsiteSetting", websiteSettingSchema);
