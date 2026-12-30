import { publish } from "../../alerts/publish.js";
import Subscription from "../../models/Subscription.js";
import Request from "../../models/SubscriptionRequest.js";
import Order from "../../models/Order.js";

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      customer: req.user._id,
    }).sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error("Get my orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve orders.",
    });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("customer", "name email phone accountType")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error("Get all orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve orders.",
    });
  }
};

export const updateOrder = async (req, res) => {
  try {
    const allowedStatuses = ["pending", "confirmed", "preparing", "completed", "cancelled"];

    const allowedPayments = ["unpaid", "pending", "paid", "rejected", "refunded"];

    const { status, paymentStatus } = req.body;

    if (status !== undefined && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    if (paymentStatus !== undefined && !allowedPayments.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status.",
      });
    }

    const update = {};

    if (status !== undefined) update.status = status;
    if (paymentStatus !== undefined) {
      update.paymentStatus = paymentStatus;
    }

    const order = await Order.findByIdAndUpdate(req.params.id, update, {
      returnDocument: "after",
      runValidators: true,
    }).populate("customer", "name email phone accountType");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (order.status === "cancelled" || order.paymentStatus === "refunded") {
      await Subscription.updateMany({ order: order._id }, { status: "cancelled" });
      await Request.updateMany(
        { order: order._id, status: { $in: ["pending", "quoted"] } },
        { status: "cancelled" },
      );
    }
    await publish({
      customer: order.customer,
      kind: "bookings",
      id: order.id,
      title: "Order " + order.status,
      message: order.reference + " · " + order.paymentStatus,
    });
    return res.json({
      success: true,
      message: "Order updated.",
      data: order,
    });
  } catch (error) {
    console.error("Update order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update order.",
    });
  }
};
