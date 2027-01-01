import WebsiteSetting from "../models/WebsiteSetting.js";

const defaults = {
  landing: {},
  businessName: "",
  phone: "",
  email: "",
  address: "",
  whatsapp: "",
  websiteTitle: "KHAAO PYEEO",
  tagline: "Bhook Lagi? Khaao Pyeeo!",
  brandName: "KHAAO PYEEO",
  primaryColor: "#843f23",
  secondaryColor: "#fff4e7",
  aboutContent:
    "KHAAO PYEEO brings traditional Pakistani homemade meal subscriptions to individuals, students and offices.",
  homeContent: "",
  heroTitle: "Delicious Homemade Food Delivered to You",
  heroDescription: "Homemade meal subscriptions for offices, students and teams.",
  plansHeading: "Explore Our Meal Plans",
  plansDescription: "Choose the subscription that suits your needs.",
  howHeading: "How It Works",
  benefitsHeading: "Why Choose KHAAO PYEEO?",
  jazzcashAccountTitle: "",
  jazzcashAccountNumber: "",
  easypaisaAccountTitle: "",
  easypaisaAccountNumber: "",
  bankAccountTitle: "",
  bankAccountNumber: "",
  bankName: "",
  bankIban: "",
  footerSections: [],
  socialLinks: [],
  footerClosing: "Good Food. Homemade Feel. Happy Meals.",
};

function toPublicSettings(document) {
  const value = document?.toObject ? document.toObject() : document || {};

  const { _id, __v, key, createdAt, updatedAt, ...publicFields } = value;

  return { ...defaults, ...publicFields };
}

import { publicRead } from "../services/publicCache.js";

export async function getPublicWebsiteSettings(req, res, next) {
  try {
    const compact = req.query.compact === "1";
    const settings = await publicRead("settings:"+compact, async () => {
      const row = await WebsiteSetting.findOne({key:"public"},compact ? "-landing" : "").lean();
      return toPublicSettings(row);
    });
    res.set("Cache-Control","no-store").json({ success:true, settings });
  } catch (error) {
    next(error);
  }
}

export async function getAdminWebsiteSettings(req, res, next) {
  try {
    const settings = await WebsiteSetting.findOneAndUpdate(
      { key: "public" },
      { $setOnInsert: { key: "public" } },
      {
        returnDocument: "after",
        upsert: true,
        setDefaultsOnInsert: true,
      },
    );

    res.json({
      success: true,
      settings: toPublicSettings(settings),
    });
  } catch (error) {
    next(error);
  }
}

export async function saveWebsiteSettings(req, res, next) {
  try {
    const allowed = Object.keys(defaults);
    const updates = {};

    allowed.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    });

    if (updates.footerSections && !Array.isArray(updates.footerSections)) {
      return res.status(400).json({
        success: false,
        message: "Footer sections must be a list.",
      });
    }

    if (updates.socialLinks && !Array.isArray(updates.socialLinks)) {
      return res.status(400).json({
        success: false,
        message: "Social links must be a list.",
      });
    }

    if (updates.socialLinks?.some((s) => !s || (s.url && !/^https?:\/\/[^\s]+$/i.test(s.url))))
      return res.status(400).json({ message: "Use full https:// URLs for social links." });
    if (updates.landing !== undefined) {
      const fields = updates.landing;
      if (
        !fields ||
        Array.isArray(fields) ||
        typeof fields !== "object" ||
        Object.keys(fields).length > 90
      )
        return res.status(400).json({ message: "Invalid landing page." });
      for (const [key, value] of Object.entries(fields)) {
        const photo = /^(logo|hero|plan[0-3]image)$/.test(key);
        if (
          !/^[a-zA-Z][a-zA-Z0-9]{0,32}$/.test(key) ||
          typeof value !== "string" ||
          (photo
            ? value.length > 245000 ||
              (value && !/^data:image\/(webp|png|jpeg);base64,[a-zA-Z0-9+/=]+$/.test(value))
            : value.length > 600) ||
          (key.endsWith("link") &&
            !/^\/(plans(\/[a-z0-9_-]+)?|customize|login|register|#(about|contact|plans))$/i.test(
              value,
            ))
        )
          return res.status(400).json({
            message: "Check landing field " + key + ". Use an internal plan link or smaller image.",
          });
      }
    }
    for (const field of ["primaryColor", "secondaryColor"]) {
      if (updates[field] && !/^#[0-9a-f]{6}$/i.test(updates[field])) {
        return res.status(400).json({
          success: false,
          message: `${field} must be a six-digit hex color.`,
        });
      }
    }

    const settings = await WebsiteSetting.findOneAndUpdate(
      { key: "public" },
      {
        $set: updates,
        $setOnInsert: { key: "public" },
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    res.json({
      success: true,
      message: "Website settings saved.",
      settings: toPublicSettings(settings),
    });
  } catch (error) {
    next(error);
  }
}
