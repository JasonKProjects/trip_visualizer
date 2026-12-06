import { trip } from "../data/trip-data.js";
import { flightsAtAirport } from "../data/route-entries.js";
import { createPlaceMarker } from "./place-marker.js";

export class AirportMarkers {
  constructor(layer, onAirportClick) {
    this.markers = new Map();
    Object.entries(trip.airports).forEach(([code, airport]) => {
      const marker = createPlaceMarker(layer, airport, (clickedMarker) => {
        onAirportClick(code, airport, flightsAtAirport(code), clickedMarker);
      });
      this.markers.set(code, marker);
    });
  }

  get(code) {
    return this.markers.get(code);
  }
}
