import mongoose from "mongoose";
import Plan from "../models/Plan.js";
import Menu from "../models/Menu.js";
import DiscountTier from "../models/DiscountTier.js";
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function validMealSchedule(schedule) {
  return (
    Array.isArray(schedule) &&
    schedule.length === 5 &&
    new Set(schedule.map((item) => item?.day)).size === 5 &&
    weekdays.every((day) =>
      schedule.some(
        (item) =>
          item?.day === day && typeof item.meal === "string" && mongoose.isValidObjectId(item.meal),
      ),
    )
  );
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function findActivePlanByName(name) {
  const trimmed = String(name || "").trim();
  if (!trimmed) return null;

  let plan = await Plan.findOne({ name: trimmed, active: true });
  if (plan) return plan;

  plan = await Plan.findOne({
    name: new RegExp(`^${escapeRegex(trimmed)}$`, "i"),
    active: true,
  });
  return plan;
}

async function resolveActiveMenuId(rawMenuId) {
  if (rawMenuId === undefined || rawMenuId === null || rawMenuId === "") {
    return { provided: false, menuId: null };
  }

  const id = String(rawMenuId).trim();

  if (!mongoose.isValidObjectId(id)) {
    return { provided: true, menuId: null, invalid: true };
  }

  const menu = await Menu.findOne({ _id: id, isActive: true }, "_id").lean();
  if (!menu) {
    return { provided: true, menuId: null, invalid: true };
  }

  return { provided: true, menuId: String(menu._id) };
}

async function loadMenuSchedule(menuId) {
  if (!menuId || !mongoose.isValidObjectId(menuId)) return null;

  const menu = await Menu.findById(menuId).lean();
  if (!menu?.isActive) return null;

  return (menu.mealSchedule || []).map((entry) => ({
    day: entry.day,
    meal: entry.meal,
  }));
}

async function computePredefinedPrice(request) {
  const plan = await findActivePlanByName(request.planName);
  if (!plan) return null;

  const duration = String(request.duration || "").toLowerCase();
  const perPersonPrice = duration === "monthly" ? plan.monthlyPrice : plan.weeklyPrice;

  if (
    perPersonPrice === null ||
    perPersonPrice === undefined ||
    !Number.isFinite(Number(perPersonPrice))
  ) {
    return null;
  }

  const headcount =
    Number.isFinite(Number(request.headcount)) && Number(request.headcount) > 0
      ? Number(request.headcount)
      : 1;

  const tier = await DiscountTier.findOne({
    active: true,
    minHeadcount: { $lte: headcount },
    $or: [{ maxHeadcount: null }, { maxHeadcount: { $gte: headcount } }],
  }).sort({ minHeadcount: -1 });

  const basePrice = Number(perPersonPrice) * headcount;
  const discountPercentage = tier ? Number(tier.discount) || 0 : 0;
  const discountAmount = (basePrice * discountPercentage) / 100;

  const finalPrice = Number((basePrice - discountAmount).toFixed(2));

  return finalPrice;
}

export {
  validMealSchedule,
  findActivePlanByName,
  resolveActiveMenuId,
  loadMenuSchedule,
  computePredefinedPrice,
};
