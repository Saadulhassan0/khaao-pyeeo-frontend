import { customerOnly } from "../middleware/authMiddleware.js";
import express from "express";
import {
  getMyDeliveries,
  getAllDeliveries,
  updateDelivery,
  generateDeliveries,
} from "../controllers/deliveryController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/generate", protect, adminOnly, generateDeliveries);
router.get("/my", protect, customerOnly, getMyDeliveries);
router.get("/", protect, adminOnly, getAllDeliveries);
router.patch("/:id", protect, adminOnly, updateDelivery);

export default router;
