// Loads one trip's JSON files (served at ./trip/) and keeps them in `trip`.
// Every other module reads trip data from here after loadTrip() resolves.
// See docs/trip-format.md for the file format and each setting's meaning.

const TRIP_BASE = "./trip/";

const DEFAULT_PALETTE = {
  outbound: "#d6755c",
  city: "#738d78",
  overnight: "#5146a2",
  visit: "#6386a1",
  mountain: "#c39445"
};

const DEFAULT_SETTINGS = {
  title: "My Trip",
  page_title: null,
  eyebrow: "",
  intro: "",
  summary: null,
  luggage: "",
  footer: "",
  pdf: null,
  features: { today: true, weather: true, hotels: true },
  currency: null,
  emergency: null,
  taxi_card: {
    lang: "",
    ask: "",
    hint: "Show this to a taxi driver or front desk.",
    list_note: "Tap a hotel to show its local-language address for a taxi driver.",
    empty_note: "No hotels booked yet. Each booked hotel gets a button here that opens its taxi card: local address, phone, and a map link.",
    missing_note: "No local-language address saved for this stay yet."
  },
  map: {
    day_zoom: 7,
    legend: {
      overnight: "Overnight stay",
      visit: "Visit / day trip",
      mountain: "Mountain route stop",
      airport: "Airport"
    }
  },
  popups: {
    default_summary: "{city} is a stop on your trip.",
    visit_dates_heading: "Visit dates",
    stay_itinerary: true,
    place_matching: "text",
    route_kinds: {
      train: { tag: "Daily plan", fallback_tag: "Overland journey" },
      mountain: { tag: "Daily plan", fallback_tag: "Overland journey" }
    }
  },
  palette: {}
};

export const trip = {
  settings: DEFAULT_SETTINGS,
  palette: DEFAULT_PALETTE,
  airports: {},
  destinations: {},
  places: {},
  aliases: {},
  flights: [],
  overlandRoutes: [],
  stays: [],
  hotels: [],
  schedule: []
};

export async function loadTrip(base = TRIP_BASE) {
  const settings = mergeDeep(DEFAULT_SETTINGS, await fetchJson(base, "trip.json"));
  const [places, routes, hotels, schedule] = await Promise.all([
    fetchJson(base, "places.json", { optional: true }),
    fetchJson(base, "routes.json", { optional: true }),
    settings.features.hotels ? fetchJson(base, "hotels.json", { optional: true }) : null,
    fetchJson(base, "schedule.json")
  ]);
  if (!Array.isArray(schedule)) throw new Error("schedule.json must contain an array of day objects.");

  trip.settings = settings;
  trip.palette = { ...DEFAULT_PALETTE, ...trip.settings.palette };
  trip.airports = places?.airports ?? {};
  trip.destinations = places?.destinations ?? {};
  trip.places = { ...trip.airports, ...trip.destinations };
  trip.aliases = places?.aliases ?? {};
  trip.flights = routes?.flights ?? [];
  trip.overlandRoutes = routes?.overland ?? [];
  trip.stays = routes?.stays ?? [];
  trip.hotels = Array.isArray(hotels) ? hotels : [];
  trip.schedule = schedule;
  return trip;
}

async function fetchJson(base, name, { optional = false } = {}) {
  // "no-cache" makes the browser check for a newer copy on every load.
  const response = await fetch(`${base}${name}`, { cache: "no-cache" });
  if (response.status === 404 && optional) return null;
  if (!response.ok) throw new Error(`Could not load ${name} (${response.status}).`);
  return response.json();
}

// Plain objects merge key by key; arrays and other values replace.
function mergeDeep(base, override) {
  if (!isPlainObject(base) || !isPlainObject(override)) return override === undefined ? base : override;
  const merged = { ...base };
  for (const [key, value] of Object.entries(override)) merged[key] = mergeDeep(base[key], value);
  return merged;
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

// Replaces "{name}" placeholders in a settings string.
export function fillTemplate(text, values) {
  return String(text).replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
}
