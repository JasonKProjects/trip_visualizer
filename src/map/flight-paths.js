import { trip } from "../data/trip-data.js";
import { relatedFlights } from "../data/route-entries.js";
import { coordinatesForRoute } from "./route-geometry.js";
import { drawRouteLine } from "./route-line.js";

// One curved line per flight. Clicking a line lists every flight on that
// airport pair.
export class FlightPaths {
  constructor(layer, places, onFlightPathClick) {
    this.layers = new Map();
    trip.flights.forEach((flight) => {
      const coordinates = coordinatesForRoute(flight, places);
      const line = drawRouteLine(layer, flight, coordinates, (event) => {
        onFlightPathClick(relatedFlights(flight), event.latlng);
      });
      this.layers.set(flight.id, line);
    });
  }
}
