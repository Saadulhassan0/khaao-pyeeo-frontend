import Request from "../models/SubscriptionRequest.js";

// A cart can contain several plans, but only the order is payable.
export async function queueOrder(order, user) {
  for (const [index, item] of order.items.entries()) {
    if (item.itemType !== "plan") continue;
    const sourceKey = "order-" + order.id + "-" + index;
    await Request.updateOne(
      { sourceKey },
      {
        $setOnInsert: {
          order: order._id,
          customer: user._id,
          customerType: user.accountType,
          companyName: user.corporateProfile?.companyName,
          portions: item.quantity,
          headcount: user.accountType === "corporate" ? item.quantity : undefined,
          mealSchedule: item.mealSchedule,
          subscriptionType: "predefined",
          planName: item.name,
          duration: item.duration,
          deliveryAddress: order.deliveryAddress,
          estimatedPrice: item.lineTotal,
          customerNotes: order.customerNotes,
        },
      },
      { upsert: true, runValidators: true },
    );
  }
}

export async function customRequest(custom) {
  const sourceKey = "custom-" + custom.id;
  return Request.findOneAndUpdate(
    { sourceKey },
    {
      $setOnInsert: {
        customer: custom.customer,
        customerType: custom.customerType,
        portions: custom.headcount || 1,
        companyName: custom.companyName,
        headcount: custom.customerType === "corporate" ? custom.headcount : undefined,
        subscriptionType: "custom",
        duration: custom.duration,
        mealSchedule: custom.mealSchedule,
        selectedMeals: custom.mealSchedule.map((m) => m.meal).filter(Boolean),
        deliveryAddress: custom.deliveryAddress,
        estimatedPrice: custom.estimatedPrice ?? custom.quotedPrice,
        customerNotes: custom.customerNotes,
      },
    },
    { upsert: true, returnDocument: "after", runValidators: true },
  );
}
