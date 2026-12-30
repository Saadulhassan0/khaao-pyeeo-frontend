import { customerOnly } from "../middleware/authMiddleware.js";
import express from "express";

import {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrder,
} from "../controllers/orderController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, customerOnly, createOrder);
router.get("/my", protect, customerOnly, getMyOrders);
router.get("/", protect, adminOnly, getAllOrders);
router.patch("/:id", protect, adminOnly, updateOrder);

export default router;
