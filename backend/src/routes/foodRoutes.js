import express from "express";
import {
  getFoodItems,
  getFoodItem,
  createFoodItem,
  updateFoodItem,
  deleteFoodItem,
} from "../controllers/foodController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getFoodItems);
router.get("/admin", protect, adminOnly, getFoodItems);
router.get("/:id", getFoodItem);

router.post("/", protect, adminOnly, createFoodItem);
router.put("/:id", protect, adminOnly, updateFoodItem);
router.delete("/:id", protect, adminOnly, deleteFoodItem);

export default router;
