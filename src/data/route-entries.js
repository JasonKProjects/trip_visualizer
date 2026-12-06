import { trip } from "./trip-data.js";

// All flights, overland routes and stays from routes.json, in that order.
export const routeEntries = () => [...trip.flights, ...trip.overlandRoutes, ...trip.stays];

export const flightsAtAirport = (code) =>
  trip.flights.filter((flight) => flight.locations.includes(code));

export const staysAtPlace = (code) =>
  trip.stays.filter((stay) => stay.locations.includes(code));

// Every flight between the same two airports, in either direction.
export const relatedFlights = (flight) => {
  const route = [...flight.locations].sort().join(":");
  return trip.flights.filter((candidate) => [...candidate.locations].sort().join(":") === route);
};
