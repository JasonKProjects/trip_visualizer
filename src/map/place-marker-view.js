import { trip } from "../data/trip-data.js";
import { escapeHtml } from "../utils/html.js";

const MARKER_SYMBOLS = { airport: "✈", mountain: "▲" };

// Palette key for each marker type; other types use the "city" color.
const MARKER_COLOR_KEYS = {
  airport: "outbound",
  mountain: "mountain",
  overnight: "overnight",
  visit: "visit"
};

// Round badge for a place; cities show their first letter.
export function markerIconHtml(place) {
  const color = trip.palette[MARKER_COLOR_KEYS[place.type]] ?? trip.palette.city;
  const symbol = MARKER_SYMBOLS[place.type] ?? escapeHtml(place.short.slice(0, 1));
  return `<div class="map-marker ${place.type}" style="--marker-color:${color}"><span>${symbol}</span></div>`;
}
