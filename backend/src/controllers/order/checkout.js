import { purchase } from "../../services/planSchedule.js";
import { publish } from "../../alerts/publish.js";
import { writeGroup } from "../../services/writeGroup.js";
import { queueOrder } from "../../services/requests.js";
import crypto from "node:crypto";
import mongoose from "mongoose";
import { phoneNumber, validEmail } from "../../services/phone.js";
import Order from "../../models/Order.js";
import FoodItem from "../../models/FoodItem.js";
import Plan from "../../models/Plan.js";

const makeReference = () =>
  `KP-${Date.now().toString(36).toUpperCase()}-${crypto
    .randomBytes(3)
    .toString("hex")
    .toUpperCase()}`;

export const createOrder = async (req, res) => {
  try {
    const { items, deliveryAddress, customerNotes = "", deliveryFee = 0 } = req.body;

    if (
      !phoneNumber(req.body.contact?.phone) ||
      !req.body.contact?.name?.trim() ||
      (req.body.contact?.email && !validEmail(req.body.contact.email))
    )
      return res
        .status(400)
        .json({ message: "Enter a valid delivery contact and 11-digit mobile number." });
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Add at least one item.",
      });
    }

    if (typeof deliveryAddress !== "string" || !deliveryAddress.trim()) {
      return res.status(400).json({
        success: false,
        message: "Delivery address is required.",
      });
    }

    if (!Number.isFinite(Number(deliveryFee)) || Number(deliveryFee) < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery fee.",
      });
    }

    const normalizedItems = [];

    for (const item of items) {
      const quantity = Number(item.quantity ?? 1);
      const name = String(item.name ?? item.planName ?? "").trim();

      const itemType = item.itemType ?? (item.planId ? "plan" : "food");

      if (
        !name ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        !["food", "plan"].includes(itemType)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid order item.",
        });
      }

      if (item.itemId && !mongoose.isValidObjectId(item.itemId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid item identifier.",
        });
      }

      let authoritativePrice, product;

      if (itemType === "food") {
        if (!item.itemId) {
          return res.status(400).json({
            success: false,
            message: "Food items must reference a valid itemId.",
          });
        }
        const food = await FoodItem.findById(item.itemId);
        product = food;
        if (!food || !food.isAvailable || food.price == null) {
          return res.status(400).json({
            success: false,
            message: "Food item not found.",
          });
        }
        authoritativePrice = food.price;
      } else if (itemType === "plan") {
        let plan = null;
        if (item.itemId && mongoose.isValidObjectId(item.itemId)) {
          plan = await Plan.findById(item.itemId);
        }
        if (!plan && item.planId) {
          plan = await Plan.findOne({ id: String(item.planId).toLowerCase() });
        }
        product = plan;
        if (!plan || !plan.active) {
          return res.status(400).json({
            success: false,
            message: "Plan not found.",
          });
        }
        const duration = ["weekly", "monthly"].includes(item.duration) ? item.duration : "weekly";
        authoritativePrice = duration === "monthly" ? plan.monthlyPrice : plan.weeklyPrice;
        if (authoritativePrice === null || authoritativePrice === undefined) {
          return res.status(400).json({
            success: false,
            message: "The selected plan has no price configured.",
          });
        }
      }

      if (!Number.isFinite(authoritativePrice) || authoritativePrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Unable to determine item price.",
        });
      }

      const terms = itemType === "plan"
        ? await purchase(product, item, quantity, req.user.accountType === "corporate")
        : {lineTotal: Number((quantity * authoritativePrice).toFixed(2)), mealSchedule: []};

      normalizedItems.push({
        itemType,
        itemId: product._id,
        name: product.name,
        description: String(item.description || ""),
        quantity,
        unitPrice: authoritativePrice,
        ...terms,
        duration: ["weekly", "monthly"].includes(item.duration)
          ? item.duration
          : itemType === "plan"
            ? "weekly"
            : "one_time",

      });
    }

    const subtotal = Number(
      normalizedItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2),
    );

    const fee = Number(Number(deliveryFee).toFixed(2));

    const order = await writeGroup(async () => {
      const order = await Order.create({
        reference: makeReference(),
        contact: req.body.contact,
        customer: req.user._id,
        items: normalizedItems,
        deliveryAddress: deliveryAddress.trim(),
        customerNotes: String(customerNotes).trim(),
        subtotal,
        deliveryFee: fee,
        totalAmount: Number((subtotal + fee).toFixed(2)),
        currency: "PKR",
      });

      await queueOrder(order, req.user);
      return order;
    });
    await publish({
      customer: req.user,
      kind: "bookings",
      staff: true,
      id: order.id,
      title: "Order received",
      message: order.reference + " · PKR " + order.totalAmount,
    });
    return res.status(201).json({
      success: true,
      message: "Order created successfully.",
      data: order,
    });
  } catch (error) {
    if (error.status === 409) return res.status(409).json({message:error.message});
    console.error("Create order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create order.",
    });
  }
};
