import Subscription from "../models/Subscription.js";
import Order from "../models/Order.js";
import Food from "../models/FoodItem.js";
import { computeEndDate, businessDay } from "./businessDay.js";
import { computePredefinedPrice, validMealSchedule, loadMenuSchedule } from "./planRules.js";

function fail(message) {
  throw Object.assign(new Error(message), { status: 409 });
}

// Repeating a partially saved approval must never create two subscriptions.
export async function activate(request, menuId) {
  const prior = await Subscription.findOne({ request: request._id });
  if (prior) return prior;
  const customer = request.customer;
  const order = request.order && (await Order.findOne({ _id: request.order, customer }));
  if (
    request.order &&
    (!order || order.status === "cancelled" || order.paymentStatus === "refunded")
  )
    fail("Order is no longer available.");
  if (!order && (await Subscription.exists({ customer, status: "active" })))
    fail("An active subscription already exists.");
  if (order && order.paymentStatus !== "paid") fail("Verify this order's payment first.");
  const purchased = order && request.subscriptionType === "predefined" &&
    request.mealSchedule?.[0]?.week === 1;
  let schedule = request.mealSchedule;
  let price = request.quotedPrice;
  if (request.subscriptionType === "predefined") {
    if (!purchased) schedule = await loadMenuSchedule(menuId || request.menu);
    if (!schedule) fail("Select an active menu before approval.");
    if (!purchased) request.menu = menuId || request.menu;
    price = order ? request.estimatedPrice : await computePredefinedPrice(request);
  }
  if (!Number.isFinite(price) || price < 0)
    fail("Configure the plan price or enter a custom quote.");
  const meals = schedule.map((entry) => ({
    week: entry.week,
    day: entry.day,
    meal: entry.meal ? String(entry.meal) : undefined,
    description: entry.description,
  }));
  const manual =
    request.subscriptionType === "custom" &&
    meals.length === 5 &&
    ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].every((day) =>
      meals.some((m) => m.day === day && m.description?.trim()),
    );
  const weeks = purchased && request.duration === "monthly" ? 4 : 1;
  const valid = meals.length === weeks * 5 && Array.from({length:weeks}, (_,i) =>
    validMealSchedule(meals.filter(row => (row.week || 1) === i+1))).every(Boolean);
  if (!manual && !valid) fail("Provide one meal for each weekday.");
  const ids = [...new Set(meals.map((m) => m.meal).filter(Boolean))];
  if (
    !purchased && ids.length &&
    (await Food.countDocuments({ _id: { $in: ids }, isAvailable: true })) !== ids.length
  )
    fail("Replace unavailable meals.");
  const startDate = businessDay();
  const renewal = await Subscription.exists({ customer, status: "expired" });
  const {
    customerType,
    companyName,
    headcount,
    subscriptionType,
    planName,
    duration,
    selectedMeals,
    deliveryAddress,
  } = request;
  return Subscription.create({
    customer,
    request: request._id,
    order: request.order,
    sourceKey: request.sourceKey,
    customerType,
    companyName,
    headcount,
    subscriptionType,
    planName,
    duration,
    selectedMeals,
    deliveryAddress,
    portions: headcount || request.portions || 1,
    mealSchedule: meals,
    price,
    startDate,
    endDate: computeEndDate(startDate, duration),
    reactivatedAt: renewal ? new Date() : undefined,
    paymentStatus: order?.paymentStatus === "paid" ? "Verified" : "Pending",
    bookingReference: order?.reference || "SR-" + request.id,
    status: "active",
  });
}
