import { addDays } from "../utils/dates.js";
import { codeForPlaceName, realLongitude } from "./place-catalog.js";
import { trip } from "./trip-data.js";

const FORECAST_DAYS = 16;
const SHOW_DAYS = 5;
const OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast";
const DAILY_FIELDS = "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunset";

// Decides what the weather box shows on `today`:
//   { status: "hidden" }                    after the trip or no known cities
//   { status: "too-early", availableFrom }  trip is beyond the forecast range
//   { status: "ready", days }               [{ day, place }] to fetch
export function planForecast(schedule, today) {
  const firstDay = schedule[0]?.date;
  const lastDay = schedule[schedule.length - 1]?.date;
  if (!firstDay || today > lastDay) return { status: "hidden" };

  const windowEnd = addDays(today, FORECAST_DAYS - 1);
  if (firstDay > windowEnd) {
    return { status: "too-early", availableFrom: addDays(firstDay, -(FORECAST_DAYS - 1)) };
  }

  const days = upcomingDaysWithPlaces(schedule, today, windowEnd);
  return days.length ? { status: "ready", days } : { status: "hidden" };
}

// The next few trip days whose overnight city is on the map.
function upcomingDaysWithPlaces(schedule, today, windowEnd) {
  return schedule
    .filter((day) => day.date >= today)
    .slice(0, SHOW_DAYS)
    .map((day) => ({ day, place: trip.places[codeForPlaceName(day.city)] }))
    .filter(({ day, place }) => place && day.date <= windowEnd);
}

// One request covering every city. Resolves to a Map of city → daily data.
export async function fetchDailyForecasts(placeList) {
  const cities = uniqueByShortName(placeList);
  const response = await fetch(`${OPEN_METEO_URL}?${forecastParams(cities)}`, { cache: "no-store" });
  if (!response.ok) throw new Error(`Forecast request failed (${response.status}).`);
  const data = await response.json();
  const results = Array.isArray(data) ? data : [data];
  return new Map(cities.map((place, index) => [place.short, results[index]?.daily]));
}

function uniqueByShortName(placeList) {
  return [...new Map(placeList.map((place) => [place.short, place])).values()];
}

function forecastParams(cities) {
  return new URLSearchParams({
    latitude: cities.map((place) => place.lat.toFixed(4)).join(","),
    longitude: cities.map((place) => realLongitude(place.lng).toFixed(4)).join(","),
    daily: DAILY_FIELDS,
    timezone: "auto",
    forecast_days: String(FORECAST_DAYS)
  });
}

// Reads one date out of Open-Meteo's parallel daily arrays, or null.
export function forecastForDate(daily, date) {
  const index = daily?.time?.indexOf(date) ?? -1;
  if (index < 0) return null;
  return {
    weatherCode: daily.weather_code[index],
    high: daily.temperature_2m_max[index],
    low: daily.temperature_2m_min[index],
    rainChance: daily.precipitation_probability_max?.[index],
    sunset: daily.sunset?.[index]
  };
}
