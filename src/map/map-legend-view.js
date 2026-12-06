import { trip } from "../data/trip-data.js";
import { escapeHtml } from "../utils/html.js";

// One checked-by-default toggle per marker category the trip has. Labels
// come from trip.json "map.legend".
const LEGEND_CATEGORIES = [
  { category: "overnight", color: "var(--overnight)" },
  { category: "visit", color: "var(--blue)" },
  { category: "mountain", color: "var(--gold)" },
  { category: "airport", color: "var(--coral)" }
];

// `present`: the marker categories this trip has (a Set of names).
export function legendHtml(present) {
  return LEGEND_CATEGORIES.filter(({ category }) => present.has(category)).map(legendItemHtml).join("");
}

function legendItemHtml({ category, color }) {
  const label = trip.settings.map.legend[category] ?? category;
  return `
    <label class="map-legend-item">
      <input type="checkbox" data-marker-category="${category}" checked>
      <span class="map-legend-swatch" style="--legend-color:${color}" aria-hidden="true"></span>
      <span>${escapeHtml(label)}</span>
    </label>`;
}
