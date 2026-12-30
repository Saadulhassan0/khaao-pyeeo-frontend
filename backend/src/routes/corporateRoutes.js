import { customerOnly, corporateOnly } from "../middleware/authMiddleware.js";
import express from "express";

import {
  getCorporateProfile,
  saveCorporateProfile,
  calculateCorporatePrice,
  getCorporateDashboard,
} from "../controllers/corporateController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/profile", protect, customerOnly, corporateOnly, getCorporateProfile);
router.put("/profile", protect, customerOnly, corporateOnly, saveCorporateProfile);
router.post("/calculate-price", protect, customerOnly, corporateOnly, calculateCorporatePrice);
router.get("/dashboard", protect, customerOnly, corporateOnly, getCorporateDashboard);

export default router;
