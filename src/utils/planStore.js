// Keep every predefined plan in one browser-storage collection for all profiles.
export const defaultPlans = [
  { id: "basic", name: "Basic", description: "", features: "", meals: "", weeklyPrice: "", monthlyPrice: "", active: true },
  { id: "standard", name: "Standard", description: "", features: "", meals: "", weeklyPrice: "", monthlyPrice: "", active: true },
  { id: "premium", name: "Premium", description: "", features: "", meals: "", weeklyPrice: "", monthlyPrice: "", active: true },
];

const PLAN_STORAGE_KEY = "khaaoPyeeoPredefinedPlans";
export const PLANS_UPDATED_EVENT = "khaaoPyeeoPlansUpdated";

// Read the saved collection and safely fall back to the original three plans.
export function getSavedPlans() {
  try {
    const saved = localStorage.getItem(PLAN_STORAGE_KEY);
    if (!saved) return defaultPlans;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : defaultPlans;
  } catch (error) {
    console.error("Unable to read saved plans:", error);
    return defaultPlans;
  }
}

// Save once and notify pages already open in this browser tab.
export function savePlans(plans) {
  try {
    localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(plans));
    window.dispatchEvent(new Event(PLANS_UPDATED_EVENT));
    return true;
  } catch (error) {
    console.error("Unable to save plans:", error);
    return false;
  }
}

// Create URL-safe unique IDs so newly created plans have working detail routes.
export function createPlanId(name) {
  const base = String(name || "plan").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "plan";
  const existing = new Set(getSavedPlans().map((plan) => plan.id));
  let id = base;
  let suffix = 2;
  while (existing.has(id)) id = `${base}-${suffix++}`;
  return id;
}
