// Helpers for reading the planned activities on one schedule day.

export const PLAN_SLOTS = ["morning", "midday", "evening"];

// The day's time slots that have at least one planned item.
export function filledSlots(day) {
  return PLAN_SLOTS.filter((slot) => day[slot] && day[slot].length);
}

// Plan items may be plain strings or { title, details } objects.
export function toPlanItem(item) {
  return typeof item === "string" ? { title: item, details: "" } : item;
}

// "Lisbon → Porto" on travel days, otherwise the day's city.
export function dayRouteLabel(day) {
  const isTravelDay = day.start_city && day.end_city && day.start_city !== day.end_city;
  if (isTravelDay) return `${day.start_city} → ${day.end_city}`;
  return day.city || day.start_city || "";
}
