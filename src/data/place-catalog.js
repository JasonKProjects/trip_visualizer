import { trip } from "./trip-data.js";

// Every name a place can appear under in the schedule: its code, full name,
// short name, and any aliases from places.json.
export function namesForPlace(code) {
  const place = trip.places[code];
  if (!place) return [code];
  return [code, place.name, place.short, ...(trip.aliases[code] || [])];
}

export function codeForPlaceName(name) {
  if (trip.places[name]) return name;
  return Object.keys(trip.places).find((code) => namesForPlace(code).includes(name));
}

// Days that stay at, travel through, or visit the place with this code.
// popups.place_matching picks how strictly schedule names must match:
//   "text"  (default) case-insensitive; day trips and key locations match
//           when their text mentions the place
//   "exact" names must match exactly, including locations and key locations
export function scheduleDaysForPlace(schedule, code) {
  return trip.settings.popups.place_matching === "exact"
    ? schedule.filter((day) => dayNamesPlace(day, code) || dayVisitsPlace(day, code))
    : schedule.filter((day) => dayMentionsPlace(day, code));
}

// In "exact" mode: is the place listed among the day's visited locations?
export function dayVisitsPlace(day, code) {
  const names = namesForPlace(code);
  return [...(day.locations || []), ...(day.key_locations || [])].some((name) => names.includes(name));
}

function dayNamesPlace(day, code) {
  const names = namesForPlace(code);
  return [day.city, day.start_city, day.end_city].some((name) => names.includes(name));
}

function dayMentionsPlace(day, code) {
  const names = namesForPlace(code).map((name) => name.toLocaleLowerCase());
  const directNames = [day.city, day.start_city, day.end_city, ...(day.locations || [])].filter(Boolean);
  if (directNames.some((name) => names.includes(name.toLocaleLowerCase()))) return true;
  return [...(day.key_locations || []), ...(day.day_trips || [])].some((entry) => {
    const text = typeof entry === "string" ? entry : [entry.title, entry.details].filter(Boolean).join(" ");
    return names.some((name) => text.toLocaleLowerCase().includes(name));
  });
}

// Longitudes may be shifted by ±360° to keep long routes continuous on the
// map (e.g. a Pacific-centered view). This returns the real longitude for
// outside services such as weather lookups.
export function realLongitude(lng) {
  return ((((lng + 180) % 360) + 360) % 360) - 180;
}
