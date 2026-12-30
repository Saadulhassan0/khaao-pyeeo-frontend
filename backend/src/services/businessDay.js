// Store Pakistan calendar dates at UTC midnight with an exclusive end.
export function businessDay(now = new Date()) {
  const local = new Date(now.getTime() + 5 * 3600000);
  return new Date(local.toISOString().slice(0, 10) + "T00:00:00Z");
}
export function computeEndDate(startDate, duration) {
  const end = new Date(startDate);
  end.setUTCDate(end.getUTCDate() + (duration === "monthly" ? 28 : 7));
  return end;
}
