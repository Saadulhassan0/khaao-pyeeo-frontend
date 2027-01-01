import { displayTerm, validateTerm } from "../services/subscriptionTerm.js";
import { publish } from "../alerts/publish.js";
import Subscription from "../models/Subscription.js";

export const getMySubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find({
      customer: req.user._id,
    }).populate("selectedMeals mealSchedule.meal", "name price description image");

    res.json({ success: true, data: subscriptions.map(displayTerm), businessDate: businessDay() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllSubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find()
      .populate("customer", "name email phone")
      .populate("selectedMeals mealSchedule.meal", "name price description image");

    res.json({ success: true, data: subscriptions.map(displayTerm), businessDate: businessDay() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSubscription = async (req, res) => {
  try {
    const allowedStatuses = ["pending", "active", "paused", "completed", "cancelled", "expired"];

    const { status, startDate, endDate } = req.body;

    const updates = {};

    if (status !== undefined) {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid subscription status",
        });
      }
      updates.status = status;
    }

    if (startDate !== undefined) {
      updates.startDate = startDate || null;
    }

    if (endDate !== undefined) {
      updates.endDate = endDate || null;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    if (!/^[a-f\d]{24}$/i.test(req.params.id))
      return res.status(400).json({ message: "Invalid subscription ID." });
    const current = await Subscription.findById(req.params.id);
    if (!current) return res.status(404).json({ message: "Subscription not found." });
    const message = validateTerm(current, updates);
    if (message) return res.status(400).json({ success: false, message });

    // Compare the saved term to avoid overwriting a concurrent payment or date edit.
    const subscription = await Subscription.findOneAndUpdate({
      _id: current._id, status: current.status, paymentStatus: current.paymentStatus,
      startDate: current.startDate, endDate: current.endDate,
    }, { $set: updates }, { returnDocument: "after", runValidators: true });
    if (!subscription) return res.status(409).json({ message: "Subscription changed. Refresh and retry." });

    await publish({
      customer: subscription.customer,
      kind: "subscriptions",
      id: subscription.id,
      title: "Subscription " + subscription.status,
      message: subscription.planName || "Custom plan",
    });
    res.json({ success: true, data: subscription });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export { computeEndDate } from "../services/businessDay.js";
import { businessDay } from "../services/businessDay.js";
export const runExpirySweep = async () => {
  const now = businessDay();

  const expiredSubscriptions = await Subscription.find({
    status: "active",
    paymentStatus: "Verified",
    endDate: { $ne: null, $lte: now },
  });

  let expiredCount = 0;

  for (const subscription of expiredSubscriptions) {
    const result = await Subscription.updateOne(
      { _id: subscription._id, status: "active", paymentStatus: "Verified", endDate: subscription.endDate },
      { $set: { status: "expired", expiredAt: now } },
    );
    if (!result.modifiedCount) continue;
    await publish({
      customer: subscription.customer,
      kind: "subscriptions",
      id: subscription.id,
      staff: true,
      title: "Subscription expired",
      message: subscription.planName || "Custom plan",
    });
    expiredCount++;
  }

  return {
    expired: expiredCount,
    checkedAt: now.toISOString(),
  };
};

export const expireSubscriptions = async (req, res) => {
  try {
    const result = await runExpirySweep();
    return res.json({
      success: true,
      message: `Expired ${result.expired} subscription(s).`,
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to process subscription expiry.",
    });
  }
};
