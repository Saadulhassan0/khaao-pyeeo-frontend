import { customerOnly } from "../middleware/authMiddleware.js";
import express from "express";
import {
  createRequest,
  getMyRequests,
  getAllRequests,
  updateRequest,
} from "../controllers/subscriptionRequestController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, customerOnly, createRequest);
router.get("/my", protect, customerOnly, getMyRequests);

router.get("/", protect, adminOnly, getAllRequests);
router.patch("/:id", protect, adminOnly, updateRequest);

export default router;
