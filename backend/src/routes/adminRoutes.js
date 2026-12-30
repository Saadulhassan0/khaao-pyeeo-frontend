import express from "express";

import {
  getDiscountTiers,
  createDiscountTier,
  updateDiscountTier,
  deleteDiscountTier,
  getCustomers,
  getCorporates,
} from "../controllers/adminController.js";

import {
  getEmailSettings,
  saveEmailSettings,
  testEmailSettings,
} from "../controllers/emailSettingController.js";

import { getDashboardStats } from "../controllers/dashboardController.js";

import {
  getAdminWebsiteSettings,
  saveWebsiteSettings,
} from "../controllers/websiteSettingController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, adminOnly);

router.get("/dashboard/stats", getDashboardStats);

router.get("/discount-tiers", getDiscountTiers);
router.post("/discount-tiers", createDiscountTier);
router.put("/discount-tiers/:id", updateDiscountTier);
router.delete("/discount-tiers/:id", deleteDiscountTier);

router.get("/customers", getCustomers);
router.get("/corporates", getCorporates);

router.get("/website-settings", getAdminWebsiteSettings);
router.put("/website-settings", saveWebsiteSettings);

router.get("/email-settings", getEmailSettings);
router.put("/email-settings", saveEmailSettings);
router.post("/email-settings/test", testEmailSettings);

export default router;
