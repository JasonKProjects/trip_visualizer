import { toPlanItem } from "../data/day-plans.js";
import { escapeHtml } from "../utils/html.js";

// List items for a day's planned activities or AI suggestions.
export function planItemsHtml(items) {
  return items.map((item) => planItemHtml(toPlanItem(item))).join("");
}

function planItemHtml({ title, details }) {
  const detailText = details ? ` — ${escapeHtml(details)}` : "";
  return `<li><strong>${escapeHtml(title)}</strong>${detailText}</li>`;
}
