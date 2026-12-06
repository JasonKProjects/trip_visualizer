import { trip } from "../data/trip-data.js";
import { coordinatesForRoute } from "./route-geometry.js";
import { drawRouteLine } from "./route-line.js";

// Train, transfer and mountain-route lines between overnight cities.
export class OverlandRoutes {
  constructor(layer, places, onRouteClick) {
    this.layers = new Map();
    trip.overlandRoutes.forEach((route) => {
      const coordinates = coordinatesForRoute(route, places);
      const line = drawRouteLine(layer, route, coordinates, (event) => {
        onRouteClick(route, event.latlng);
      });
      this.layers.set(route.id, line);
    });
  }
}
