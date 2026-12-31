import { customerOnly, corporateOnly } from "../middleware/authMiddleware.js";
import express from "express";

import {
  getCorporateProfile,
  saveCorporateProfile,
  calculateCorporatePrice,
  getCorporateDashboard,
} from "../controllers/corporateController.js";

import { protect } from "../middleware/authMiddleware.js";

import { groupPrice } from "../services/planSchedule.js";
const router = express.Router();

router.get("/discount/:count", protect, customerOnly, corporateOnly, async (req,res) => {
  const n = Number(req.params.count);
  if (!Number.isSafeInteger(n) || n < 3) return res.status(400).json({message:"Enter at least 3 people."});
  const {discountPercentage} = await groupPrice(0,n,true);
  res.json({discountPercentage});
});

router.get("/profile", protect, customerOnly, corporateOnly, getCorporateProfile);
router.put("/profile", protect, customerOnly, corporateOnly, saveCorporateProfile);
router.post("/calculate-price", protect, customerOnly, corporateOnly, calculateCorporatePrice);
router.get("/dashboard", protect, customerOnly, corporateOnly, getCorporateDashboard);

export default router;
