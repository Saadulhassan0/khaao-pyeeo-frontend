import express from "express";
import {
  getPublicPlans,
  getAllPlans,
  createPlan,
  updatePlan,
  deletePlan,
} from "../controllers/planController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getPublicPlans);

router.get("/admin", protect, adminOnly, getAllPlans);
router.post("/", protect, adminOnly, createPlan);
router.put("/:id", protect, adminOnly, updatePlan);
router.delete("/:id", protect, adminOnly, deletePlan);

export default router;
