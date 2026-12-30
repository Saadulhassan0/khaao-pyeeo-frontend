import express from "express";
import {
  getMenus,
  getAllMenus,
  createMenu,
  updateMenu,
  deleteMenu,
} from "../controllers/menuController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getMenus);

router.get("/admin", protect, adminOnly, getAllMenus);
router.post("/", protect, adminOnly, createMenu);
router.put("/:id", protect, adminOnly, updateMenu);
router.delete("/:id", protect, adminOnly, deleteMenu);

export default router;
