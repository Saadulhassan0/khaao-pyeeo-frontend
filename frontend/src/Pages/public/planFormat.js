export const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
export const planKey = id => id.replace(/-plan$/, "");
export const cover = plan => plan.cover || "/images/" +
  (["standard","premium"].includes(planKey(plan.id)) ? planKey(plan.id) : "basic") + "-plan-food.jpg";
export const money = value => value == null ? "Unavailable" : "Rs. " + Number(value).toLocaleString("en-PK");
