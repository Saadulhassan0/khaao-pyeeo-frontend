function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

import Plan from "../../models/Plan.js";
import DiscountTier from "../../models/DiscountTier.js";

export const calculateCorporatePrice = async (req, res) => {
  try {
    if (req.user.accountType !== "corporate") {
      return res.status(403).json({
        success: false,
        message: "A corporate account is required.",
      });
    }

    const { planId, planName, duration, headcount } = req.body;
    const count = Number(headcount);

    if (!["weekly", "monthly"].includes(duration) || !Number.isInteger(count) || count < 3) {
      return res.status(400).json({
        success: false,
        message: "Provide a valid plan, duration and headcount of at least 3.",
      });
    }

    let plan = null;

    if (planId && String(planId).trim()) {
      plan = await Plan.findOne({
        id: String(planId).trim().toLowerCase(),
        active: true,
      });
    }

    if (!plan && planName && String(planName).trim()) {
      const trimmed = String(planName).trim();

      plan = await Plan.findOne({ name: trimmed, active: true });

      if (!plan) {
        plan = await Plan.findOne({
          name: new RegExp(`^${escapeRegex(trimmed)}$`, "i"),
          active: true,
        });
      }
    }

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "This plan has not been configured by the administrator.",
      });
    }

    const perPersonPrice = duration === "weekly" ? plan.weeklyPrice : plan.monthlyPrice;

    if (
      perPersonPrice === null ||
      perPersonPrice === undefined ||
      !Number.isFinite(perPersonPrice)
    ) {
      return res.status(409).json({
        success: false,
        message: `The ${duration} price for ${plan.name} has not been configured.`,
      });
    }

    const tier = await DiscountTier.findOne({
      active: true,
      minHeadcount: { $lte: count },
      $or: [{ maxHeadcount: null }, { maxHeadcount: { $gte: count } }],
    }).sort({ minHeadcount: -1 });

    const basePrice = perPersonPrice * count;
    const discountPercentage = tier ? tier.discount : 0;
    const discountAmount = (basePrice * discountPercentage) / 100;
    const finalPrice = basePrice - discountAmount;

    return res.json({
      success: true,
      data: {
        planId: plan.id,
        planName: plan.name,
        duration,
        headcount: count,
        perPersonPrice,
        basePrice,
        discountTier: tier?.name || null,
        discountPercentage,
        discountAmount,
        finalPrice,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to calculate corporate pricing.",
    });
  }
};
