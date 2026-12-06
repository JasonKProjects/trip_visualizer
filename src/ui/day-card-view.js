import { dayRouteLabel, filledSlots } from "../data/day-plans.js";
import { formatDate } from "../utils/dates.js";
import { escapeHtml, externalLinkHtml } from "../utils/html.js";
import { planItemsHtml } from "./plan-list-view.js";

export function dayCardLabel(day) {
  const route = dayRouteLabel(day);
  return `${formatDate(day.date)} itinerary${route ? `, ${route}` : ""}`;
}

// Everything inside the card's map-selection button.
export function dayCardContentHtml(day) {
  return dayCardHeadHtml(day) + routeHtml(day) + plannedSlotsHtml(day);
}

function dayCardHeadHtml(day) {
  return `
    <div class="day-card-head">
      <span class="day-card-date">${escapeHtml(formatDate(day.date))}</span>
      <span class="day-card-city">${escapeHtml(day.city || "")}</span>
    </div>`;
}

function routeHtml(day) {
  const route = dayRouteLabel(day);
  return route ? `<div class="day-card-route">${escapeHtml(route)}</div>` : "";
}

function plannedSlotsHtml(day) {
  const slots = filledSlots(day);
  if (!slots.length) return '<div class="day-empty">Plans to be added</div>';
  return slots.map((slot) => slotHtml(slot, day[slot])).join("");
}

function slotHtml(slot, items) {
  return `
    <section class="day-slot">
      <h3>${escapeHtml(slot)}</h3>
      <ul>${planItemsHtml(items)}</ul>
    </section>`;
}

// Reference links ({ label, url }) shown below the card; "" when none.
export function dayLinksHtml(links) {
  if (!Array.isArray(links) || links.length === 0) return "";
  const items = links.map((link) => externalLinkHtml(link.url, `${escapeHtml(link.label)} ↗`));
  return `<p class="day-links">${items.join("")}</p>`;
}

// Collapsed disclosure shown below the card; "" when there are none.
export function aiSuggestionsHtml(items) {
  if (!Array.isArray(items) || items.length === 0) return "";
  return `
    <details class="day-suggestions">
      <summary>Optional AI suggestions</summary>
      <ul>${planItemsHtml(items)}</ul>
    </details>`;
}
