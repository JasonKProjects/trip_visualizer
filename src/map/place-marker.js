import { markerIconHtml } from "./place-marker-view.js";

const ICON_SIZE = 30;

// Adds a labelled, clickable marker for `place` to `layer`.
export function createPlaceMarker(layer, place, onClick) {
  const L = window.L;
  const icon = L.divIcon({
    className: "",
    html: markerIconHtml(place),
    iconSize: [ICON_SIZE, ICON_SIZE],
    iconAnchor: [ICON_SIZE / 2, ICON_SIZE / 2]
  });
  const marker = L.marker([place.lat, place.lng], { icon, title: place.name, alt: place.name }).addTo(layer);
  marker.bindTooltip(place.short, { direction: "top", offset: [0, -13], className: "route-label" });
  marker.on("click", () => onClick(marker));
  return marker;
}
