import { filledSlots } from "../data/day-plans.js";
import { planItemsHtml } from "../ui/plan-list-view.js";
import { formatDate } from "../utils/dates.js";
import { escapeHtml, externalLinkHtml } from "../utils/html.js";

// Markup for map popups. Arguments marked "Html" must already be escaped.

const popupHtml = (tagHtml, bodyHtml) =>
  `<article class="popup"><div class="popup-tag">${tagHtml}</div>${bodyHtml}</article>`;

const sectionHtml = (tagHtml, bodyHtml) =>
  `<section class="popup-flight"><div class="popup-tag">${tagHtml}</div>${bodyHtml}</section>`;

const arrowLinkHtml = (item) => externalLinkHtml(item.url, `${escapeHtml(item.label)} ↗`);

export const paragraphHtml = (text) => `<p>${escapeHtml(text)}</p>`;

// ---- Flights and airports ----

export function airportPopupHtml(airport, airportCode, flights) {
  const info = airport.airportInfo
    ? `<p class="popup-detail">${arrowLinkHtml(airport.airportInfo)}</p>`
    : "";
  const cards = flights.map((flight) => flightCardHtml(flight, airportCode)).join("");
  return popupHtml(`Flights at ${escapeHtml(airport.short)}`, info + cards);
}

export function flightGroupPopupHtml(flights) {
  const cards = flights.map((flight) => flightCardHtml(flight)).join("");
  return popupHtml("Flights using this route", cards);
}

// At an airport, only that airport's lounges are listed.
function flightCardHtml(flight, airportCode) {
  const seat = flight.seat
    ? `<p class="popup-detail"><strong>${escapeHtml(flight.seat.description)}</strong></p>`
    : "";
  const lounges = (flight.lounge || []).filter((lounge) => !airportCode || lounge.airport === airportCode);
  const links = [...(flight.seat?.links || []), ...lounges].map(arrowLinkHtml).join("");
  const body = `<h3>${escapeHtml(flight.title)}</h3><p>${escapeHtml(flight.detail)}</p>${seat}${links}`;
  return sectionHtml(escapeHtml(flight.date), body);
}

// ---- Overland routes ----

// A route with no matching schedule day: its title, detail and links.
export function overlandPopupHtml(route, tag) {
  const body = `<h3>${escapeHtml(route.title)}</h3><p>${escapeHtml(route.detail)}</p>`;
  return popupHtml(escapeHtml(tag), body + routeLinksHtml(route));
}

// The plan for the day a route is traveled. `showRouteDetail` adds the
// route's own note (used for unconfirmed transfers).
export function routeDayPopupHtml(route, day, { tag, showRouteDetail = false }) {
  const summary = day.summary ? paragraphHtml(day.summary) : "";
  const routeDetail = showRouteDetail ? paragraphHtml(route.detail) : "";
  const plan = slotSectionsHtml(day);
  const fallback = !plan && !summary ? "<p>No detailed plans have been added for this day yet.</p>" : "";
  const head = `<h3>${escapeHtml(route.title)}</h3><div class="popup-date">${escapeHtml(formatDate(day.date))}</div>`;
  return popupHtml(escapeHtml(tag), head + summary + routeDetail + plan + fallback + routeLinksHtml(route));
}

// Reference links saved on a route (e.g. an official map or timetable).
function routeLinksHtml(route) {
  if (!route.links?.length) return "";
  return `<p class="popup-detail">${route.links.map(arrowLinkHtml).join("")}</p>`;
}

function slotSectionsHtml(day) {
  return filledSlots(day)
    .map((slot) => sectionHtml(escapeHtml(slot), `<ul>${planItemsHtml(day[slot])}</ul>`))
    .join("");
}

// ---- Cities and stays ----

export function cityPopupHtml(cityName, dateRangesHtml, bodyHtml) {
  return popupHtml(`Plans for ${escapeHtml(cityName)}`, dateRangesHtml + bodyHtml);
}

// ranges: [{ label, summary }]
export function dateRangesHtml(ranges, heading) {
  if (!ranges.length) return "";
  const items = ranges.map(({ label, summary }) =>
    `<li><strong>${escapeHtml(label)}</strong>${summary ? ` — ${escapeHtml(summary)}` : ""}</li>`
  );
  return sectionHtml(heading, `<ul>${items.join("")}</ul>`);
}

// groups: [{ heading, entries: [{ item, date }] }]
export function highlightsHtml(groups) {
  return groups.map(({ heading, entries }) => {
    const items = entries.map(({ item, date }) => highlightItemHtml(item, date)).join("");
    return sectionHtml(heading, `<ul>${items}</ul>`);
  }).join("");
}

function highlightItemHtml(item, date) {
  const details = item.details ? ` — ${escapeHtml(item.details)}` : "";
  return `<li><strong>${escapeHtml(item.title)}</strong> · ${escapeHtml(formatDate(date))}${details}</li>`;
}

// Day-by-day plans for a stay; "" when no day has plans.
export function cityItineraryHtml(days) {
  const dayPlans = days.map((day) => {
    const plan = slotSectionsHtml(day);
    return plan ? sectionHtml(escapeHtml(formatDate(day.date)), plan) : "";
  }).join("");
  return dayPlans ? sectionHtml("Itinerary", dayPlans) : "";
}
