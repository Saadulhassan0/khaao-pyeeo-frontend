import mongoose from "mongoose";
import Category from "../models/Category.js";
import FoodItem from "../models/FoodItem.js";

export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json({ success: true, categories });
  } catch (error) {
    res.status(500).json({ success: false, message: "Could not fetch categories" });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name, description, image } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ success: false, message: "Category name is required" });
    }

    const category = await Category.create({ name, description, image });
    res.status(201).json({ success: true, category });
  } catch (error) {
    const status = error.code === 11000 ? 409 : 500;
    res.status(status).json({
      success: false,
      message: error.code === 11000 ? "Category already exists" : "Could not create category",
    });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    res.json({ success: true, category });
  } catch (error) {
    res.status(400).json({ success: false, message: "Could not update category" });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid category ID" });
    }

    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    const referencedCount = await FoodItem.countDocuments({
      category: category._id,
    });

    if (referencedCount > 0) {
      return res.status(409).json({
        success: false,
        message: `Cannot delete this category: ${referencedCount} food item(s) still use it. Reassign or delete those food items first.`,
      });
    }

    await category.deleteOne();

    res.json({ success: true, message: "Category deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: "Could not delete category" });
  }
};
