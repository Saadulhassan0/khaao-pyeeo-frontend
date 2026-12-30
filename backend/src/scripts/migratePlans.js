import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/database.js";
import Plan from "../models/Plan.js";

function makePlanId(name) {
  return (
    String(name || "plan")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "plan"
  );
}

async function migratePlans() {
  try {
    await connectDB();

    const plans = await Plan.find().sort({ createdAt: 1 });

    const usedIds = new Set(plans.map((plan) => plan.id).filter(Boolean));

    let updatedCount = 0;

    for (const plan of plans) {
      const updates = {};

      if (!plan.id) {
        const baseId = makePlanId(plan.name);
        let uniqueId = baseId;
        let suffix = 2;

        while (usedIds.has(uniqueId)) {
          uniqueId = `${baseId}-${suffix++}`;
        }

        updates.id = uniqueId;
        usedIds.add(uniqueId);
      }

      if (Object.keys(updates).length > 0) {
        await Plan.updateOne({ _id: plan._id }, { $set: updates });

        updatedCount++;
        console.log(`Updated plan: ${plan.name}`);
      }
    }

    const migratedPlans = await Plan.find().sort({ createdAt: 1 });

    console.log("\nPlan migration completed.");
    console.log(`Records checked: ${plans.length}`);
    console.log(`Records updated: ${updatedCount}`);
    console.log("Current plans:");

    migratedPlans.forEach((plan) => {
      console.log({
        name: plan.name,
        id: plan.id,
        weeklyPrice: plan.weeklyPrice,
        monthlyPrice: plan.monthlyPrice,
        active: plan.active,
      });
    });
  } catch (error) {
    console.error("Plan migration failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

migratePlans();
