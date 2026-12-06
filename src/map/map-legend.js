import { trip } from "../data/trip-data.js";
import { markerCategory } from "./city-markers.js";
import { layerForCategory } from "./map-layers.js";
import { legendHtml } from "./map-legend-view.js";

// Adds the top-right legend whose checkboxes show or hide marker categories.
export function addMapLegend(map, layers) {
  const control = window.L.control({ position: "topright" });
  control.onAdd = () => createLegendElement(map, layers);
  control.addTo(map);
}

function createLegendElement(map, layers) {
  const L = window.L;
  const legend = L.DomUtil.create("div", "map-legend");
  legend.setAttribute("role", "group");
  legend.setAttribute("aria-label", "Map legend");
  legend.innerHTML = legendHtml(presentCategories());
  L.DomEvent.disableClickPropagation(legend);
  L.DomEvent.disableScrollPropagation(legend);
  legend.addEventListener("change", (event) => toggleCategory(map, layers, event.target));
  return legend;
}

function toggleCategory(map, layers, target) {
  const checkbox = target.closest("[data-marker-category]");
  if (!checkbox) return;
  const layer = layerForCategory(layers, checkbox.dataset.markerCategory);
  if (checkbox.checked) layer.addTo(map);
  else map.removeLayer(layer);
}

// Marker categories that will appear on the map for this trip.
function presentCategories() {
  const categories = new Set(Object.entries(trip.destinations).map(([code, place]) => markerCategory(code, place)));
  if (Object.keys(trip.airports).length) categories.add("airport");
  return categories;
}
