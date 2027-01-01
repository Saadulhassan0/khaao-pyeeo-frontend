import { publish } from "../alerts/publish.js";
import { businessDay } from "../services/businessDay.js";
import mongoose from "mongoose";
import Delivery from "../models/Delivery.js";
import Subscription from "../models/Subscription.js";

export const getMyDeliveries = async (req, res) => {
  try {
    const deliveries = await Delivery.find({
      customer: req.user._id,
    })
      .populate("subscription", "bookingReference planName")
      .populate("foodItem", "name")
      .sort({ scheduledDate: 1, _id: 1 }).lean();

    return res.json({
      success: true,
      data: deliveries,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllDeliveries = async (req, res) => {
  try {
    const deliveries = await Delivery.find()
      .populate("customer", "name email phone")
      .populate("subscription", "bookingReference planName")
      .populate("foodItem", "name")
      .sort({ scheduledDate: 1, _id: 1 }).lean();

    return res.json({
      success: true,
      data: deliveries,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateDelivery = async (req, res) => {
  try {
    const allowedStatuses = [
      "scheduled",
      "preparing",
      "out_for_delivery",
      "delivered",
      "cancelled",
    ];

    const { status, deliveryNotes } = req.body;

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery status.",
      });
    }

    const delivery = await Delivery.findById(req.params.id);

    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: "Delivery not found.",
      });
    }

    const previousStatus = delivery.status;

    if (status) {
      delivery.status = status;
    }

    if (deliveryNotes !== undefined) {
      delivery.deliveryNotes = deliveryNotes;
    }

    await delivery.save();

    if (status && status !== previousStatus) {
      await publish({
        customer: delivery.customer,
        kind: "deliveries",
        id: delivery.id,

        title: "Delivery update",
        message: "Your delivery is " + status.replaceAll("_", " ") + ".",
      });
    }
    return res.json({
      success: true,
      data: delivery,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const generateDeliveries = async (req, res) => {
  try {
    const dateInput = req.body.date ? new Date(req.body.date) : businessDay();
    if (Number.isNaN(dateInput.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid date.",
      });
    }

    const dayName = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][
      dateInput.getUTCDay()
    ];

    if (["Saturday", "Sunday"].includes(dayName)) {
      return res.status(400).json({
        success: false,
        message: "The current menu schedule supports weekdays only.",
      });
    }

    const dayStart = new Date(
      Date.UTC(dateInput.getUTCFullYear(), dateInput.getUTCMonth(), dateInput.getUTCDate()),
    );
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

    const activeSubscriptions = await Subscription.find({
      status: "active",
      paymentStatus: "Verified",
      startDate: { $lt: dayEnd },
      endDate: { $gt: dayStart },
    });

    let created = 0;
    let skipped = 0;
    let duplicates = 0;

    for (const subscription of activeSubscriptions) {
      const existing = await Delivery.findOne({
        subscription: subscription._id,
        scheduledDate: { $gte: dayStart, $lt: dayEnd },
      });

      if (existing) {
        duplicates++;
        continue;
      }

      const week = Math.floor((dayStart - subscription.startDate) / 604800000) % 4 + 1;
      const dayMeal = (subscription.mealSchedule || []).find(entry =>
        entry.day === dayName && (!entry.week || entry.week === week));

      if (!dayMeal || (!dayMeal.description && !mongoose.isValidObjectId(dayMeal.meal))) {
        skipped++;
        continue;
      }

      try {
        const scheduled = await Delivery.create({
          occurrence: subscription.id + "-" + dayStart.toISOString().slice(0, 10),
          portions: subscription.headcount || subscription.portions || 1,
          subscription: subscription._id,
          customer: subscription.customer,
          foodItem: dayMeal.meal,
          mealDescription: dayMeal.description,
          scheduledDate: dayStart,
          deliveryAddress: subscription.deliveryAddress,
          status: "scheduled",
        });
        void publish({
          customer: subscription.customer,
          kind: "deliveries",
          id: scheduled.id,
          title: "Delivery scheduled",
          message: dayStart.toISOString().slice(0, 10),
          mail: true,
        });
      } catch (error) {
        if (error.code === 11000) {
          duplicates++;
          continue;
        }
        throw error;
      }
      created++;
    }

    return res.json({
      success: true,
      message: "Delivery generation complete.",
      data: { date: dayStart.toISOString(), created, skipped, duplicates },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to generate deliveries.",
    });
  }
};
