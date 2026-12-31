import mongoose from "mongoose";
import FoodItem from "../models/FoodItem.js";
import Plan from "../models/Plan.js";
import Menu from "../models/Menu.js";
import Subscription from "../models/Subscription.js";
import SubscriptionRequest from "../models/SubscriptionRequest.js";

export const getFoodItems = async (req, res) => {
  try {
    const filter = req.user?.role === "admin" ? {} : { isAvailable: true };

    if (req.query.category) filter.category = req.query.category;
    if (req.query.search) {
      filter.name = { $regex: req.query.search, $options: "i" };
    }

    const items = await FoodItem.find(filter).populate("category", "name").sort({ createdAt: -1 });

    res.json({ success: true, count: items.length, items });
  } catch (error) {
    res.status(500).json({ success: false, message: "Could not fetch food items" });
  }
};

export const getFoodItem = async (req, res) => {
  try {
    const item = await FoodItem.findOne({
      _id: req.params.id,
      isAvailable: true,
    }).populate("category", "name");

    if (!item) {
      return res.status(404).json({ success: false, message: "Food item not found" });
    }

    res.json({ success: true, item });
  } catch (error) {
    res.status(400).json({ success: false, message: "Invalid food item ID" });
  }
};

export const createFoodItem = async (req, res) => {
  try {
    const { name, price, category } = req.body;

    if (!name?.trim() || price === undefined || !category) {
      return res.status(400).json({
        success: false,
        message: "Name, price and category are required",
      });
    }

    const item = await FoodItem.create(req.body);
    res.status(201).json({ success: true, item });
  } catch (error) {
    res.status(400).json({ success: false, message: "Could not create food item" });
  }
};

export const updateFoodItem = async (req, res) => {
  try {
    const item = await FoodItem.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!item) {
      return res.status(404).json({ success: false, message: "Food item not found" });
    }

    res.json({ success: true, item });
  } catch (error) {
    res.status(400).json({ success: false, message: "Could not update food item" });
  }
};

export const deleteFoodItem = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid food item ID" });
    }

    const item = await FoodItem.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: "Food item not found" });
    }

    const [planCount, menuCount, subscriptionCount, requestCount] = await Promise.all([
      Plan.countDocuments({"schedule.meal":item._id}),
      Menu.countDocuments({
        $or: [{ items: item._id }, { "mealSchedule.meal": item._id }],
      }),
      Subscription.countDocuments({
        $or: [{ selectedMeals: item._id }, { "mealSchedule.meal": item._id }],
      }),
      SubscriptionRequest.countDocuments({
        $or: [{ selectedMeals: item._id }, { "mealSchedule.meal": item._id }],
      }),
    ]);

    if (planCount > 0 || menuCount > 0 || subscriptionCount > 0 || requestCount > 0) {
      const parts = [];
      if (planCount) parts.push(planCount+" plan(s)");
      if (menuCount > 0) parts.push(`${menuCount} menu(s)`);
      if (subscriptionCount > 0) parts.push(`${subscriptionCount} subscription(s)`);
      if (requestCount > 0) parts.push(`${requestCount} subscription request(s)`);

      return res.status(409).json({
        success: false,
        message: `Cannot delete this food item: it is used in ${parts.join(", ")}. Disable it instead (set isAvailable=false).`,
      });
    }

    await item.deleteOne();

    res.json({ success: true, message: "Food item deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: "Could not delete food item" });
  }
};
