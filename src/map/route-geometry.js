const CURVE_POINTS = 36;
const FLIGHT_BEND = 0.105;
const TRAIN_BEND = -0.045;

// [lat, lng] points for drawing a route, or null for routes without a line.
// Flights and trains are gentle curves. A route with "shape": "stops" (a
// multi-stop mountain route, or an unconfirmed transfer) is drawn as
// straight segments through its stops.
export function coordinatesForRoute(entry, places) {
  const points = entry.locations.map((code) => placePoint(entry, places[code], code));
  if (entry.kind === "flight") return curvedPath(points[0], points[1], FLIGHT_BEND);
  if (entry.shape === "stops") return points;
  if (entry.kind === "train") return curvedPath(points[0], points[1], TRAIN_BEND);
  return null;
}

function placePoint(entry, place, code) {
  if (!place) throw new Error(`Route "${entry.id}" refers to unknown place "${code}".`);
  return [place.lat, place.lng];
}

// Quadratic Bézier curve; `bend` pushes the middle of the curve sideways.
export function curvedPath(start, end, bend) {
  const control = controlPoint(start, end, bend);
  return Array.from({ length: CURVE_POINTS }, (_, index) =>
    bezierPoint(start, control, end, index / (CURVE_POINTS - 1))
  );
}

function controlPoint(start, end, bend) {
  const latDelta = end[0] - start[0];
  const lngDelta = end[1] - start[1];
  return [
    (start[0] + end[0]) / 2 + lngDelta * bend,
    (start[1] + end[1]) / 2 - latDelta * bend
  ];
}

function bezierPoint(start, control, end, t) {
  const inverse = 1 - t;
  const along = (axis) =>
    inverse * inverse * start[axis] + 2 * inverse * t * control[axis] + t * t * end[axis];
  return [along(0), along(1)];
}
