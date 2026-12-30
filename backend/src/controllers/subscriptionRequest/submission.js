import { publish } from "../../alerts/publish.js";
import {
  validMealSchedule,
  findActivePlanByName,
  resolveActiveMenuId,
} from "../../services/planRules.js";
import SubscriptionRequest from "../../models/SubscriptionRequest.js";

import FoodItem from "../../models/FoodItem.js";

export const createRequest = async (req, res) => {
  try {
    const {
      customerType,
      companyName,
      representativeName,
      headcount,
      subscriptionType,
      planName,
      menuId,
      menu,
      duration,
      selectedMeals,
      mealSchedule,
      deliveryAddress,
      estimatedPrice,
      customerNotes,
    } = req.body;

    if (
      !customerType ||
      !subscriptionType ||
      !duration ||
      !deliveryAddress ||
      estimatedPrice === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required request details.",
      });
    }

    if (
      customerType !== req.user.accountType ||
      !["individual", "corporate"].includes(customerType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer type.",
      });
    }

    const peopleCount = Number(headcount);
    if (customerType === "corporate" && (!Number.isInteger(peopleCount) || peopleCount < 3)) {
      return res.status(400).json({
        success: false,
        message: "Corporate headcount must be at least 3.",
      });
    }

    if (subscriptionType === "predefined") {
      if (!planName || !String(planName).trim()) {
        return res.status(400).json({
          success: false,
          message: "Select a predefined plan.",
        });
      }
      const plan = await findActivePlanByName(planName);
      if (!plan) {
        return res.status(400).json({
          success: false,
          message:
            "The selected predefined plan is not available. Please refresh the plans and try again.",
        });
      }
    }

    if (
      subscriptionType === "custom" &&
      (!Array.isArray(selectedMeals) || selectedMeals.length === 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Select at least one meal for a custom subscription.",
      });
    }

    if (
      !["predefined", "custom"].includes(subscriptionType) ||
      !["weekly", "monthly"].includes(duration) ||
      !Number.isFinite(Number(estimatedPrice)) ||
      Number(estimatedPrice) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription details or estimated price.",
      });
    }

    let storedMenuId = null;
    if (subscriptionType === "predefined") {
      const rawMenuId = menuId ?? menu;
      const resolved = await resolveActiveMenuId(rawMenuId);
      if (resolved.invalid) {
        return res.status(400).json({
          success: false,
          message: "The selected menu is not available. Please choose an active menu.",
        });
      }
      storedMenuId = resolved.menuId;
    }

    if (mealSchedule && mealSchedule.length > 0) {
      if (!validMealSchedule(mealSchedule)) {
        return res.status(400).json({
          success: false,
          message:
            "Meal schedule must contain one valid food item (FoodItem id) for each weekday, Monday through Friday.",
        });
      }
      const mealIds = mealSchedule.map((item) => item.meal);
      const existingMeals = await FoodItem.find({ _id: { $in: mealIds } }, "_id").lean();
      const existingIds = new Set(existingMeals.map((item) => String(item._id)));
      const missing = mealIds.filter((id) => !existingIds.has(String(id)));
      if (missing.length > 0) {
        return res.status(400).json({
          success: false,
          message: "One or more selected food items no longer exist. Please choose valid meals.",
        });
      }
    }

    const request = await SubscriptionRequest.create({
      customer: req.user._id,
      customerType,
      companyName,
      representativeName,
      headcount: customerType === "corporate" ? peopleCount : undefined,
      subscriptionType,
      planName: subscriptionType === "predefined" ? String(planName).trim() : undefined,
      menu: subscriptionType === "predefined" ? storedMenuId : null,
      duration,
      selectedMeals: subscriptionType === "custom" ? selectedMeals : [],
      mealSchedule: subscriptionType === "custom" ? mealSchedule : [],
      deliveryAddress,
      estimatedPrice: Number(estimatedPrice),
      customerNotes,
    });

    await publish({
      customer: req.user,
      kind: "subscriptions",
      id: request.id,
      title: "Subscription request received",
      message: request.planName + " · " + request.duration + " · Pending review",
      staff: true,
      details: request,
    });
    return res.status(201).json({
      success: true,
      message: "Subscription request submitted successfully.",
      data: request,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
