import Food from "../models/FoodItem.js";
import DiscountTier from "../models/DiscountTier.js";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const fail = message => { throw Object.assign(new Error(message), { status: 409 }); };

function complete(rows) {
  return Array.isArray(rows) && [5, 20].includes(rows.length) &&
    rows.every((row, i) => row?.week === Math.floor(i / 5) + 1 &&
      row.day === days[i % 5] && row.meal);
}

export async function validatePlan(plan) {
  if (typeof plan.active !== "boolean") fail("Select the plan visibility.");
  if (plan.cover && (typeof plan.cover !== "string" || plan.cover.length > 1450000 ||
      !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(plan.cover)))
    fail("Select a JPEG, PNG or WebP cover up to 1 MB.");
  if (!plan.active && !plan.schedule?.length) return;
  if (!complete(plan.schedule)) fail("Assign a dish to every weekday before publishing.");
  if (plan.active && plan.weeklyPrice == null && plan.monthlyPrice == null)
    fail("Enter at least one price before publishing.");
  const ids = [...new Set(plan.schedule.map(row => String(row.meal)))];
  if (ids.some(id => !/^[a-f0-9]{24}$/i.test(id))) fail("Invalid food selection.");
  if (plan.active && await Food.countDocuments({_id: {$in: ids}, isAvailable:true}) !== ids.length)
    fail("Replace missing or unavailable dishes before publishing.");
}

// Send each food photo once even if it appears in several weeks or plans.
export async function catalogue(plans, admin = false, summary = false) {
  const ids = plans.flatMap(p => p.schedule?.map(row => row.meal) || []);
  const foods = await Food.find({_id: {$in: ids}}, summary || admin ? "isAvailable" : "name image isAvailable").lean();
  const available = new Set(foods.filter(f => f.isAvailable).map(f => String(f._id)));
  const rows = plans.map(plan => ({
    ...plan, ready: complete(plan.schedule) && plan.schedule.every(row => available.has(String(row.meal)))
      && (plan.weeklyPrice != null || plan.monthlyPrice != null),
  }));
  return {plans: admin ? rows : rows.filter(p => p.ready), foods: admin ? [] : foods.filter(f=>f.isAvailable)};
}

export async function groupPrice(price, quantity, corporate) {
  if (corporate && quantity < 3) fail("Corporate plans require at least three people.");
  const tier = corporate && await DiscountTier.findOne({
    active: true, minHeadcount: {$lte: quantity},
    $or: [{maxHeadcount:null}, {maxHeadcount:{$gte:quantity}}],
  }).sort({minHeadcount:-1});
  const discountPercentage = tier?.discount || 0;
  const base = price * quantity;
  return {tierName:tier?.name || null, discountPercentage, lineTotal: Number((base - base * discountPercentage / 100).toFixed(2))};
}

export async function purchase(plan, item, quantity, corporate) {
  const rows = plan.schedule;
  if (!complete(rows)) fail("This plan needs a weekday menu. Choose another plan.");
  if (item.revision && item.revision !== plan.updatedAt.toISOString())
    fail("The plan changed. Open the plan again to review its menu and price.");
  const foods = await Food.find({_id:{$in:rows.map(r=>r.meal)}, isAvailable:true}, "name").lean();
  const names = new Map(foods.map(f=>[String(f._id), f.name]));
  if (rows.some(r=>!names.has(String(r.meal)))) fail("A scheduled dish is no longer available.");
  const monthly = item.duration === "monthly";
  const pricing = await groupPrice(monthly ? plan.monthlyPrice : plan.weeklyPrice, quantity, corporate);
  if (item.expectedTotal != null && Number(item.expectedTotal) !== pricing.lineTotal)
    fail("Your price changed. Please review the plan again.");
  const mealSchedule = Array.from({length: monthly ? 20 : 5}, (_, i) => {
    const row = rows[i % rows.length];
    return {week: Math.floor(i/5)+1, day:row.day, meal:String(row.meal), description:names.get(String(row.meal))};
  });
  return {lineTotal:pricing.lineTotal, discountPercentage:pricing.discountPercentage, mealSchedule};
}
