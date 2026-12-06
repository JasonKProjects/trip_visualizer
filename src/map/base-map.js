const TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const PACIFIC_CENTER = [38.8, -150];
const PACIFIC_ZOOM = 2.7;

// Leaflet map with OpenStreetMap tiles and bottom-left zoom buttons.
export function createBaseMap(container) {
  const L = window.L;
  const map = L.map(container, { zoomControl: false, scrollWheelZoom: true, preferCanvas: true })
    .setView(PACIFIC_CENTER, PACIFIC_ZOOM);
  L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19 }).addTo(map);
  L.control.zoom({ position: "bottomleft" }).addTo(map);
  return map;
}

// Zooms out far enough to show every place on the trip.
export function fitToPlaces(map, placeList) {
  const points = placeList.map((place) => [place.lat, place.lng]);
  map.fitBounds(window.L.latLngBounds(points), { padding: [65, 60], maxZoom: 3 });
}
