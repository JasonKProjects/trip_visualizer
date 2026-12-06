import { trip } from "../data/trip-data.js";
import { scheduleDaysForPlace } from "../data/place-catalog.js";
import { staysAtPlace } from "../data/route-entries.js";
import { createPlaceMarker } from "./place-marker.js";

// Markers for every destination, sorted into the overnight, visit and
// mountain legend layers.
export class CityMarkers {
  constructor(markerLayers, schedule, onCityClick) {
    this.markers = new Map();
    Object.entries(trip.destinations).forEach(([code, place]) => {
      const category = markerCategory(code, place);
      const markerPlace = category === "mountain" ? place : { ...place, type: category };
      const marker = createPlaceMarker(markerLayers[category], markerPlace, (clickedMarker) => {
        if (hasPlans(schedule, code)) onCityClick(code, clickedMarker);
      });
      this.markers.set(code, marker);
    });
  }

  get(code) {
    return this.markers.get(code);
  }
}

export function markerCategory(code, place) {
  if (place.type === "mountain") return "mountain";
  return staysAtPlace(code).length ? "overnight" : "visit";
}

// Only open a popup for places the trip actually stays at or visits.
function hasPlans(schedule, code) {
  return staysAtPlace(code).length > 0 || scheduleDaysForPlace(schedule, code).length > 0;
}
