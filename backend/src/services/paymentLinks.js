import Order from "../models/Order.js";
import Subscription from "../models/Subscription.js";
import { isValidObjectId } from "mongoose";
import { businessDay, computeEndDate } from "./businessDay.js";

// Resolve old reference-only payments against the same customer.
export async function resolveBooking(customer, { orderId, subscriptionId, bookingReference }) {
  const ref = String(bookingReference || "").trim();
  if ((orderId && subscriptionId) || (!orderId && !subscriptionId && !ref)) return null;
  if ((orderId || subscriptionId) && !isValidObjectId(orderId || subscriptionId)) return null;
  const order =
    !subscriptionId &&
    (await Order.findOne({ customer, ...(orderId ? { _id: orderId } : { reference: ref }) }));
  if (order) {
    if (
      (ref && ref !== order.reference) ||
      ["cancelled"].includes(order.status) ||
      order.paymentStatus === "refunded"
    )
      return null;
    return {
      order: order._id,
      reference: order.reference,
      amount: order.totalAmount,
      paid: order.paymentStatus === "paid",
    };
  }
  if (orderId) return null;
  const sub = await Subscription.findOne({
    customer,
    ...(subscriptionId ? { _id: subscriptionId } : { bookingReference: ref }),
  });
  if (
    !sub ||
    sub.order ||
    (ref && ref !== sub.bookingReference) ||
    ["cancelled", "expired", "completed"].includes(sub.status)
  )
    return null;
  return {
    subscription: sub._id,
    reference: sub.bookingReference,
    amount: sub.price,
    paid: sub.paymentStatus === "Verified",
  };
}

export async function applyDecision(target, status) {
  const filter = target.order ? { order: target.order } : { _id: target.subscription };
  const subs = await Subscription.find({ ...filter, bookingReference: target.reference });
  for (const sub of subs) {
    if (
      status === "Verified" &&
      sub.paymentStatus !== "Verified" &&
      sub.startDate < businessDay()
    ) {
      sub.startDate = businessDay();
      sub.endDate = computeEndDate(sub.startDate, sub.duration);
    }
    sub.paymentStatus = status;
    await sub.save();
  }
  if (target.order)
    await Order.updateOne(
      { _id: target.order },
      { paymentStatus: status === "Verified" ? "paid" : "rejected" },
    );
}
