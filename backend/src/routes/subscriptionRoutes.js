import { customerOnly } from "../middleware/authMiddleware.js";
import express from "express";
import {
  getMySubscriptions,
  getAllSubscriptions,
  updateSubscription,
  expireSubscriptions,
} from "../controllers/subscriptionController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/expire", protect, adminOnly, expireSubscriptions);

router.get("/my", protect, customerOnly, getMySubscriptions);
router.get("/", protect, adminOnly, getAllSubscriptions);
router.patch("/:id", protect, adminOnly, updateSubscription);

export default router;
