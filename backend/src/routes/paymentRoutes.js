import { customerOnly } from "../middleware/authMiddleware.js";
import express from "express";

import {
  submitPayment,
  getMyPayments,
  getAllPayments,
  updatePaymentStatus,
  getPaymentProof,
} from "../controllers/paymentController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, customerOnly, submitPayment);

router.get("/my", protect, customerOnly, getMyPayments);

router.get("/", protect, adminOnly, getAllPayments);

router.patch("/:id/status", protect, adminOnly, updatePaymentStatus);

router.get("/:id/proof", protect, adminOnly, getPaymentProof);

export default router;
