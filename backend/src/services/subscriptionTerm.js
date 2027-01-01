import { businessDay, computeEndDate } from "./businessDay.js";

export function initialTerm(duration, verified) {
  if (!verified) return { status: "pending", startDate: null, endDate: null };
  const startDate = businessDay();
  return { status: "active", startDate, endDate: computeEndDate(startDate, duration) };
}

// Older direct requests could be saved as active before payment.
// Present them as awaiting payment without rewriting historical records.
export function displayTerm(sub) {
  if (sub.status === "active" && sub.paymentStatus !== "Verified") {
    return { ...sub.toObject(), ...initialTerm(sub.duration, false) };
  }
  return sub;
}

function calendarDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}(?:T00:00:00\.000Z)?$/.test(value))
    return null;
  const date = new Date(value);
  if (!Number.isFinite(+date) || date.toISOString().slice(0,10) !== value.slice(0,10)) return null;
  return date;
}

export function validateTerm(current, changes) {
  const status = changes.status ?? current.status;
  const verified = current.paymentStatus === "Verified";
  if (!verified && ["active", "paused", "completed"].includes(status))
    return "Verify payment before activating this subscription.";
  for (const field of ["startDate", "endDate"]) {
    if (!(field in changes)) continue;
    if (!verified) return "Dates are assigned when payment is verified.";
    changes[field] = calendarDate(changes[field]);
    if (!changes[field]) return "Enter a valid start and end date.";
  }
  const start = changes.startDate ?? current.startDate;
  const end = changes.endDate ?? current.endDate;
  if (start && end && start >= end) return "End date must be after start date.";
  if (status === "active") {
    if (!start || !end) return "Set both dates before activation.";
    if (end <= businessDay()) return "Choose an end date after today before activation.";
    if (current.status !== "active") {
      changes.expiredAt = null;
      changes.reactivatedAt = new Date();
    }
  }
  return null;
}
