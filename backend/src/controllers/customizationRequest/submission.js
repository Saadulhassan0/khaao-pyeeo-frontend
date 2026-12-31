import Custom from "../../models/CustomizationRequest.js";
import Food from "../../models/FoodItem.js";
import { publish } from "../../alerts/publish.js";
import { randomUUID } from "node:crypto";
import { isValidObjectId } from "mongoose";

export async function createCustomizationRequest(req, res, next) {
  const {
    mealSchedule,
    deliveryAddress,
    headcount = 1,
    duration = "weekly",
    customerNotes = "",
    estimatedPrice,
  } = req.body;
  const user = req.user;
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  const manual =
    Array.isArray(mealSchedule) &&
    mealSchedule.every(
      (m) =>
        typeof m?.description === "string" && m.description.trim() && m.description.length <= 300,
    );
  const legacy = Array.isArray(mealSchedule) && mealSchedule.every((m) => isValidObjectId(m?.meal));
  if (
    !(manual || legacy) ||
    mealSchedule.length !== 5 ||
    !days.every((day) => mealSchedule.some((m) => m.day === day))
  )
    return res
      .status(400)
      .json({ message: "Enter a meal for every weekday (up to 300 characters each)." });
  if (
    !Number.isInteger(Number(headcount)) ||
    headcount < (user.accountType === "corporate" ? 3 : 1) ||
    !["weekly", "monthly"].includes(duration) ||
    typeof deliveryAddress !== "string" ||
    !deliveryAddress.trim() ||
    deliveryAddress.length > 600 ||
    typeof customerNotes !== "string" ||
    customerNotes.length > 1500
  )
    return res
      .status(400)
      .json({ message: "Check duration, address, number of people and notes." });
  const key = req.get("Idempotency-Key");
  const submitKey = key ? user.id + ":" + key.slice(0, 90) : undefined;
  try {
    if (!manual) {
      const ids = [...new Set(mealSchedule.map((m) => String(m.meal)))];
      if ((await Food.countDocuments({ _id: { $in: ids } })) !== ids.length)
        return res.status(400).json({ message: "Unknown menu item." });
      if (
        estimatedPrice != null &&
        (!Number.isFinite(Number(estimatedPrice)) || Number(estimatedPrice) < 0)
      )
        return res.status(400).json({ message: "Invalid estimate." });
    }
    const request = await Custom.create({
      submitKey,
      reference: "KP-" + randomUUID().slice(0, 13).toUpperCase(),
      customer: user._id,
      customerType: user.accountType,
      companyName: user.corporateProfile?.companyName,
      headcount,
      duration,
      mealSchedule: mealSchedule.map((m) =>
        manual ? { day: m.day, description: m.description.trim() } : { day: m.day, meal: m.meal },
      ),
      deliveryAddress,
      customerNotes,
      estimatedPrice: manual ? null : estimatedPrice,
    });
    const summary = request.mealSchedule
      .map((m) => m.day + " — " + (m.description || "Catalog selection"))
      .join("\n");
    await publish({
      customer: user,
      kind: "customization",
      title: "Customization request submitted",
      staff: true,
      id: request.id,
      details: request,
      message:
        "Request " +
        request.reference +
        " · " +
        duration +
        " · " +
        headcount +
        " people. Pending review.\n" +
        summary +
        "\nDelivery address: " +
        request.deliveryAddress +
        (request.customerNotes ? "\nInstructions: " + request.customerNotes : "") +
        "\nOur team will respond with a decision or quotation.",
    });
    return res
      .status(201)
      .json({ success: true, data: request, message: "Customization submitted." });
  } catch (error) {
    if (submitKey && error.code === 11000) {
      const saved = await Custom.findOne({ submitKey, customer: user._id });
      if (saved) {
        res.locals.unchanged = true;
        return res.json({ success: true, data: saved });
      }
    }
    next(error);
  }
}
