import { codeForPlaceName } from "../data/place-catalog.js";
import { routeEntries } from "../data/route-entries.js";
import { trip } from "../data/trip-data.js";
import { AirportMarkers } from "./airport-markers.js";
import { createBaseMap, fitToPlaces } from "./base-map.js";
import { CityMarkers } from "./city-markers.js";
import { FlightPaths } from "./flight-paths.js";
import { createMapLayers } from "./map-layers.js";
import { addMapLegend } from "./map-legend.js";
import { OverlandRoutes } from "./overland-routes.js";
import {
  airportPopupContent,
  cityPopupContent,
  flightGroupPopupContent,
  routePopupContent
} from "./popup-content.js";

const POPUP_MAX_HEIGHT = 420;
const POPUP_MIN_HEIGHT = 180;

// Coordinates the map's markers, route lines, legend and popups.
export class TripMap {
  constructor(container, schedule) {
    this.schedule = schedule;
    this.map = createBaseMap(container);
    this.layers = createMapLayers(this.map);
    addMapLegend(this.map, this.layers);
    this.addMarkers();
    this.addRouteLines();
    fitToPlaces(this.map, Object.values(trip.places));

    this.handleResize = () => this.map.invalidateSize();
    window.addEventListener("resize", this.handleResize);
  }

  addMarkers() {
    this.airportMarkers = new AirportMarkers(this.layers.markers.airport, (code, airport, flights, marker) => {
      this.showPopup(airportPopupContent(airport, code, flights), marker.getLatLng(), { fitMapHeight: true });
    });
    this.cityMarkers = new CityMarkers(this.layers.markers, this.schedule, (code, marker) => {
      this.showCityPopup(code, marker.getLatLng());
    });
  }

  addRouteLines() {
    const flightPaths = new FlightPaths(this.layers.flightPaths, trip.places, (flights, latlng) => {
      this.showPopup(flightGroupPopupContent(flights), latlng);
    });
    const overlandRoutes = new OverlandRoutes(this.layers.overlandRoutes, trip.places, (route, latlng) => {
      this.showPopup(routePopupContent(route, this.schedule), latlng);
    });
    this.routeLayers = new Map([...flightPaths.layers, ...overlandRoutes.layers]);
  }

  showCityPopup(code, latlng) {
    this.showPopup(cityPopupContent(this.schedule, code), latlng);
  }

  // Airport popups can list many flights, so they shrink to fit the map.
  showPopup(content, latlng, { fitMapHeight = false } = {}) {
    if (!content) return;
    const maxHeight = fitMapHeight
      ? Math.max(POPUP_MIN_HEIGHT, Math.min(POPUP_MAX_HEIGHT, this.map.getSize().y - 48))
      : POPUP_MAX_HEIGHT;
    this.map.closePopup();
    window.L.popup({ maxWidth: 330, maxHeight }).setLatLng(latlng).setContent(content).openOn(this.map);
  }

  // A day card focuses the city where that night is spent, even on travel
  // days. The day's route is used only when that city has no marker.
  focusDay(day) {
    const routeLine = this.routeLineFor(day);
    if (routeLine && !this.hasOvernightMarker(day)) {
      this.focusRoute(routeLine);
      return;
    }
    const code = this.markerCodeFor(day);
    if (code) this.focusPlace(code);
  }

  routeLineFor(day) {
    const route = routeEntries().find((entry) => entry.id === day.route_id);
    const layer = route && this.routeLayers.get(route.id);
    return layer ? { route, layer } : null;
  }

  hasOvernightMarker(day) {
    const code = day.city && codeForPlaceName(day.city);
    return Boolean(code && this.cityMarkers.get(code));
  }

  // First of the day's city, end city or start city that has a marker.
  markerCodeFor(day) {
    return [day.city, day.end_city, day.start_city]
      .map((name) => name && codeForPlaceName(name))
      .find((code) => code && this.markerAt(code));
  }

  markerAt(code) {
    return this.airportMarkers.get(code) || this.cityMarkers.get(code);
  }

  focusRoute({ route, layer }) {
    const bounds = layer.getBounds();
    this.map.fitBounds(bounds, { padding: [55, 55] });
    this.showPopup(routePopupContent(route, this.schedule), bounds.getCenter());
  }

  focusPlace(code) {
    const latlng = this.markerAt(code).getLatLng();
    this.map.flyTo(latlng, trip.settings.map.day_zoom, { duration: 0.8 });
    if (trip.places[code].type !== "airport") this.showCityPopup(code, latlng);
  }

  destroy() {
    window.removeEventListener("resize", this.handleResize);
    this.map.remove();
  }
}
