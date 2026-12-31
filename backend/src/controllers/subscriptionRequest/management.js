import { publish } from "../../alerts/publish.js";
import { writeGroup } from "../../services/writeGroup.js";
import { activate } from "../../services/activate.js";
import SubscriptionRequest from "../../models/SubscriptionRequest.js";

export const getMyRequests = async (req, res) => {
  try {
    const requests = await SubscriptionRequest.find({
      customer: req.user._id,
    })
      .populate("selectedMeals", "name price image")
      .populate("mealSchedule.meal", "name price image")
      .populate("menu", "name description");

    return res.json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllRequests = async (req, res) => {
  try {
    const requests = await SubscriptionRequest.find()
      .populate("customer", "name email phone")
      .populate("selectedMeals", "name price")
      .populate("mealSchedule.meal", "name price")
      .populate("menu", "name description");

    return res.json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateRequest = async (req, res) => {
  try {
    const allowed = ["quoted", "accepted", "rejected", "cancelled"];
    const { status, quotedPrice, menuId } = req.body;

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request status.",
      });
    }

    const request = await SubscriptionRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Subscription request not found.",
      });
    }

    if (request.order && request.mealSchedule?.[0]?.week)
      return res.status(409).json({message:"Review payment or cancel this booking in Orders."});
    const previousStatus = request.status;

    if (quotedPrice !== undefined) {
      if (!Number.isFinite(Number(quotedPrice)) || Number(quotedPrice) < 0) {
        return res.status(400).json({
          success: false,
          message: "Quoted price must be a valid non-negative number.",
        });
      }
    }

    if (previousStatus === "accepted" && status !== "accepted")
      return res.status(409).json({ message: "Manage the activated subscription instead." });
    if (quotedPrice !== undefined) request.quotedPrice = Number(quotedPrice);
    await writeGroup(async () => {
      if (status === "accepted") {
        await activate(request, menuId);
      }
      request.status = status;
      await request.save();
    });
    if (previousStatus !== status)
      await publish({
        customer: request.customer,
        kind: "subscriptions",
        id: request.id,
        title: "Subscription " + status,
        message:
          (request.planName || "Custom meals") +
          " · " +
          status +
          (request.quotedPrice != null ? " · PKR " + request.quotedPrice : ""),
      });
    return res.json({
      success: true,
      message: "Subscription request updated.",
      data: request,
    });
  } catch (error) {
    return res.status(error.status || (error.code === 11000 ? 409 : 500)).json({
      success: false,
      message: error.message,
    });
  }
};
