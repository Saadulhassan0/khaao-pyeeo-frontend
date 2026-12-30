import { customerOnly } from "../middleware/authMiddleware.js";
import express from "express";

import {
  createCustomizationRequest,
  getMyCustomizationRequests,
  getAllCustomizationRequests,
  updateCustomizationRequest,
} from "../controllers/customizationRequestController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, customerOnly, createCustomizationRequest);
router.get("/my", protect, customerOnly, getMyCustomizationRequests);
router.get("/", protect, adminOnly, getAllCustomizationRequests);
router.patch("/:id", protect, adminOnly, updateCustomizationRequest);

export default router;
