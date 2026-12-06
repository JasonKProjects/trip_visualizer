import { trip } from "../data/trip-data.js";

// Dashed route line with a direction arrow. Mountain routes are thicker
// with shorter dashes so they read differently from train lines.
export function drawRouteLine(layer, entry, coordinates, onClick) {
  const color = trip.palette[entry.color];
  const line = window.L.polyline(coordinates, lineStyle(entry, color)).addTo(layer);
  line.on("click", onClick);
  addDirectionArrow(layer, line, color);
  return line;
}

function lineStyle(entry, color) {
  const isMountain = entry.kind === "mountain";
  return {
    color,
    weight: isMountain ? 4 : 3,
    opacity: 0.8,
    dashArray: isMountain ? "3 5" : "7 8",
    lineCap: "round"
  };
}

// Needs the leaflet-polylinedecorator plugin; skipped if it did not load.
function addDirectionArrow(layer, line, color) {
  const L = window.L;
  if (!L.polylineDecorator) return;
  const arrowHead = L.Symbol.arrowHead({
    pixelSize: 9,
    polygon: false,
    pathOptions: { color, weight: 2, opacity: 0.95, interactive: false }
  });
  L.polylineDecorator(line, { patterns: [{ offset: "68%", repeat: 0, symbol: arrowHead }] }).addTo(layer);
}
