import Request from "../models/SubscriptionRequest.js";
import { activate } from "./activate.js";
import Order from "../models/Order.js";
import Subscription from "../models/Subscription.js";
import { isValidObjectId } from "mongoose";
import { initialTerm } from "./subscriptionTerm.js";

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
    customer: sub.customer,
    duration: sub.duration,
    reference: sub.bookingReference,
    amount: sub.price,
    paid: sub.paymentStatus === "Verified",
  };
}

export async function applyDecision(target, status) {
  if (!target.order) {
    const verified = status === "Verified";
    const term = initialTerm(target.duration, verified);
    if (verified && await Subscription.exists({ customer: target.customer, status: "expired" }))
      term.reactivatedAt = new Date();
    const sub = await Subscription.findOneAndUpdate({
      _id: target.subscription, customer: target.customer, bookingReference: target.reference,
      price: target.amount, paymentStatus: { $ne: "Verified" },
      status: { $in: ["pending", "active", "paused"] },
    }, { $set: { paymentStatus: status, ...term } },
    { returnDocument: "after", runValidators: true });
    if (!sub) throw Object.assign(new Error("Subscription changed. Refresh Payments."), {status:409});
    return verified ? [sub] : [];
  }
  const verified = status === "Verified";
  const order = await Order.findOneAndUpdate(
    { _id:target.order, status:{$ne:"cancelled"}, paymentStatus:{$nin:["paid","refunded"]} },
    { paymentStatus: verified ? "paid" : "rejected" },
    { returnDocument:"before" },
  );
  if (!order) throw Object.assign(new Error("Order changed. Refresh Payments."), {status:409});
  if (!verified) return [];
  const activated = [];
  const created = [];
  try {
    const requests = await Request.find({order:order._id, customer:order.customer});
    for (const [index, item] of order.items.entries()) {
      // Older orders without a stored menu retain the manual assignment path.
      if (item.itemType !== "plan" || !item.mealSchedule?.[0]?.week) continue;
      const request = requests.find(r => r.sourceKey === "order-" + order.id + "-" + index);
      if (!request || request.status !== "pending" || !request.mealSchedule[0]?.week)
        throw Object.assign(new Error("Check the pending subscription before verifying."), {status:409});
      if (await Subscription.exists({request:request._id})) throw new Error("Already activated");
      const sub = await activate(request);
      if (sub.paymentStatus !== "Verified")
        throw new Error("Unexpected subscription status");
      created.push(sub._id);
      request.status = "accepted";
      await request.save();
      activated.push(request);
    }
    if (order.status === "pending")
      await Order.updateOne({_id:order._id,status:"pending"}, {status:"confirmed"});
    return activated;
  } catch (error) {
    // Replica sets roll back with the transaction. Compensate on standalone test servers.
    if (!order.$session()) {
      await Subscription.deleteMany({_id:{$in:created},order:order._id});
      await Request.updateMany({_id:{$in:activated.map(r=>r._id)}}, {status:"pending"});
      await Order.updateOne({_id:order._id,paymentStatus:"paid"},{paymentStatus:order.paymentStatus});
    }
    throw error;
  }
}
