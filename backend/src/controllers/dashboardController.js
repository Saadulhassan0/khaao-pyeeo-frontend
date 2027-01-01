import User from "../models/User.js";
import SubscriptionRequest from "../models/SubscriptionRequest.js";
import Subscription from "../models/Subscription.js";
import Delivery from "../models/Delivery.js";
import Complaint from "../models/Complaint.js";
import Payment from "../models/Payment.js";

export const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const dayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      individualCustomers,
      corporateAccounts,
      requestTotals,
      subscriptionTotals,
      deliveryTotals,
      todayDeliveryCount,
      todayDeliveryTotals,
      complaintTotals,
      paymentTotals,
      verifiedPaymentAmount,
      recentRequests,
    ] = await Promise.all([
      User.countDocuments({ role: "customer" }),

      User.countDocuments({
        role: "customer",
        accountType: "individual",
      }),

      User.countDocuments({
        role: "customer",
        accountType: "corporate",
      }),

      SubscriptionRequest.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),

      Subscription.aggregate([{ $group: {
        _id: { $cond: [
          { $and: [{ $eq: ["$status", "active"] }, { $ne: ["$paymentStatus", "Verified"] }] },
          "pending", "$status",
        ] },
        count: { $sum: 1 },
      } }]),

      Delivery.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),

      Delivery.countDocuments({
        scheduledDate: { $gte: dayStart, $lt: dayEnd },
      }),

      Delivery.aggregate([
        { $match: { scheduledDate: { $gte: dayStart, $lt: dayEnd } } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),

      Complaint.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),

      Payment.aggregate([
        {
          $group: {
            _id: "$verificationStatus",
            count: { $sum: 1 },
          },
        },
      ]),

      Payment.aggregate([
        { $match: { verificationStatus: "Verified" } },
        {
          $group: {
            _id: null,
            total: { $sum: { $ifNull: ["$amount", 0] } },
          },
        },
      ]),

      SubscriptionRequest.find()
        .populate("customer", "name email")
        .sort({ createdAt: -1 })
        .limit(5)
        .select(
          "customerType companyName subscriptionType planName duration status estimatedPrice createdAt",
        ),
    ]);

    const toStatusCounts = (items) =>
      items.reduce((result, item) => {
        result[item._id] = item.count;
        return result;
      }, {});

    const requests = toStatusCounts(requestTotals);
    const subscriptions = toStatusCounts(subscriptionTotals);
    const deliveries = toStatusCounts(deliveryTotals);
    const todayDeliveries = toStatusCounts(todayDeliveryTotals);
    const complaints = toStatusCounts(complaintTotals);
    const payments = toStatusCounts(paymentTotals);

    return res.json({
      success: true,
      data: {
        customers: {
          total: totalUsers,
          individual: individualCustomers,
          corporate: corporateAccounts,
        },
        requests: {
          total: Object.values(requests).reduce((sum, count) => sum + count, 0),
          byStatus: requests,
        },
        subscriptions: {
          total: Object.values(subscriptions).reduce((sum, count) => sum + count, 0),
          byStatus: subscriptions,
        },
        deliveries: {
          total: Object.values(deliveries).reduce((sum, count) => sum + count, 0),
          byStatus: deliveries,
          today: {
            total: todayDeliveryCount,
            byStatus: todayDeliveries,
          },
          todayDate: dayStart.toISOString(),
        },
        complaints: {
          total: Object.values(complaints).reduce((sum, count) => sum + count, 0),
          byStatus: complaints,
        },
        payments: {
          total: Object.values(payments).reduce((sum, count) => sum + count, 0),
          byStatus: payments,
          verifiedAmount: verifiedPaymentAmount[0]?.total || 0,
        },
        recentRequests,
      },
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics.",
    });
  }
};
