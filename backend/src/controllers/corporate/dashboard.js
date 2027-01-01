import { displayTerm } from "../../services/subscriptionTerm.js";
import { businessDay } from "../../services/businessDay.js";
import Subscription from "../../models/Subscription.js";
import Delivery from "../../models/Delivery.js";

export const getCorporateDashboard = async (req, res) => {
  try {
    if (req.user.accountType !== "corporate") {
      return res.status(403).json({
        success: false,
        message: "A corporate account is required.",
      });
    }

    const customerId = req.user._id;

    const [subscriptions, totalDeliveries, deliveredDeliveries, upcomingDeliveries, nextDelivery] =
      await Promise.all([
        Subscription.find({
          customer: customerId,
          customerType: "corporate",
        }).sort({ createdAt: -1 }),

        Delivery.countDocuments({
          customer: customerId,
        }),

        Delivery.countDocuments({
          customer: customerId,
          status: "delivered",
        }),

        Delivery.countDocuments({
          customer: customerId,
          status: { $in: ["scheduled", "preparing", "out_for_delivery"] },
        }),

        Delivery.findOne({
          customer: customerId,
          status: { $in: ["scheduled", "preparing", "out_for_delivery"] },
          scheduledDate: { $gte: businessDay() },
        }).sort({ scheduledDate: 1 }),
      ]);

    const terms = subscriptions.map(displayTerm);
    const currentSubscription =
      terms.find((item) => item.status === "active") || terms[0] || null;

    return res.json({
      success: true,
      data: {
        company: {
          companyName: req.user.corporateProfile?.companyName || "",
          representativeName: req.user.corporateProfile?.representativeName || req.user.name,
          headcount: req.user.corporateProfile?.headcount || 0,
        },
        deliveries: {
          total: totalDeliveries,
          delivered: deliveredDeliveries,
          upcoming: upcomingDeliveries,
        },
        subscription: currentSubscription,
        active: terms.filter(s=>s.status==="active"),
        today: await Delivery.find({customer:customerId,scheduledDate:businessDay()}, "subscription scheduledDate status"),
        nextDelivery: nextDelivery ? nextDelivery.scheduledDate : null,
      },
    });
  } catch (error) {
    console.error("Corporate dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load corporate dashboard.",
    });
  }
};
