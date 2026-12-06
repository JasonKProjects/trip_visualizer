import { toPlanItem } from "../data/day-plans.js";
import { dayVisitsPlace, namesForPlace, scheduleDaysForPlace } from "../data/place-catalog.js";
import { staysAtPlace } from "../data/route-entries.js";
import { fillTemplate, trip } from "../data/trip-data.js";
import { consecutiveDayRanges, formatDateRange } from "../utils/dates.js";
import {
  airportPopupHtml,
  cityItineraryHtml,
  cityPopupHtml,
  dateRangesHtml,
  flightGroupPopupHtml,
  highlightsHtml,
  overlandPopupHtml,
  paragraphHtml,
  routeDayPopupHtml
} from "./popup-view.js";

// Decides what each map popup shows; markup lives in popup-view.js.
// Every function returns "" when there is nothing to show.

const HIGHLIGHT_GROUPS = [
  { heading: "Day trips", key: "day_trips" },
  { heading: "Your key locations", key: "key_locations" },
  { heading: "Can't-miss sights", key: "must_see" }
];

export function airportPopupContent(airport, airportCode, flights) {
  return flights.length ? airportPopupHtml(airport, airportCode, flights) : "";
}

export function flightGroupPopupContent(flights) {
  return flights.length ? flightGroupPopupHtml(flights) : "";
}

// Overland routes show the plan for the day they are traveled. Which route
// kinds get a popup, and its labels, come from trip.json
// "popups.route_kinds".
export function routePopupContent(route, schedule) {
  const kind = trip.settings.popups.route_kinds[route.kind];
  if (!kind) return "";
  const day = schedule.find((item) => item.route_id === route.id);
  if (!day) return overlandPopupHtml(route, kind.fallback_tag ?? kind.tag);
  return routeDayPopupHtml(route, day, { tag: kind.tag, showRouteDetail: Boolean(kind.show_detail) });
}

// Overall summary for a city or stay: date ranges first, then day trips and
// highlights, else the stay's day plans, else a one-line summary.
export function cityPopupContent(schedule, code) {
  const cityName = trip.places[code].short;
  const placeDays = scheduleDaysForPlace(schedule, code);
  const stayDays = overnightDays(placeDays, code);
  const relevantDays = stayDays.length ? stayDays : visitOnlyDays(placeDays, code);
  const rangeHeading = stayDays.length ? "Stay dates" : trip.settings.popups.visit_dates_heading;
  const ranges = dateRangesHtml(dateRanges(relevantDays), rangeHeading);
  return cityPopupHtml(cityName, ranges, cityPopupBody(code, cityName, stayDays, relevantDays));
}

function cityPopupBody(code, cityName, stayDays, relevantDays) {
  const highlights = highlightsHtml(collectHighlights(relevantDays));
  if (highlights) return highlights;
  const stays = staysAtPlace(code);
  const showItinerary = trip.settings.popups.stay_itinerary && stays.length;
  const itinerary = showItinerary ? cityItineraryHtml(stayDays) : "";
  return itinerary || paragraphHtml(citySummary(cityName, stayDays, stays));
}

// Days whose overnight city is this place (not just a visit).
function overnightDays(days, code) {
  const names = namesForPlace(code);
  return days.filter((day) => names.includes(day.city));
}

// With "exact" place matching, a place you don't stay at only counts the
// days that list it as a visited location.
function visitOnlyDays(days, code) {
  if (trip.settings.popups.place_matching !== "exact") return days;
  return days.filter((day) => dayVisitsPlace(day, code));
}

function dateRanges(days) {
  return consecutiveDayRanges(days).map(({ days: rangeDays }) => ({
    label: formatDateRange(rangeDays[0].date, rangeDays[rangeDays.length - 1].date),
    summary: rangeDays.map((day) => day.summary).find(Boolean)
  }));
}

function collectHighlights(days) {
  return HIGHLIGHT_GROUPS
    .map(({ heading, key }) => ({
      heading,
      entries: days.flatMap((day) => (day[key] || []).map((item) => ({ item: toPlanItem(item), date: day.date })))
    }))
    .filter((group) => group.entries.length);
}

function citySummary(cityName, stayDays, stays) {
  return stayDays.map((day) => day.summary).find(Boolean)
    || stays.map((stay) => stay.detail).find(Boolean)
    || fillTemplate(trip.settings.popups.default_summary, { city: cityName });
}
