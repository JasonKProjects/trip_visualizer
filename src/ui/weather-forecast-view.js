import { formatDate } from "../utils/dates.js";
import { escapeHtml, externalLinkHtml } from "../utils/html.js";

// Open-Meteo / WMO weather codes → icon and label.
const WEATHER_TYPES = [
  { codes: [0], icon: "☀️", label: "Clear" },
  { codes: [1, 2], icon: "⛅", label: "Partly cloudy" },
  { codes: [3], icon: "☁️", label: "Cloudy" },
  { codes: [45, 48], icon: "🌫️", label: "Fog" },
  { codes: [51, 53, 55, 56, 57], icon: "🌦️", label: "Drizzle" },
  { codes: [61, 63, 65, 66, 67], icon: "🌧️", label: "Rain" },
  { codes: [71, 73, 75, 77, 85, 86], icon: "🌨️", label: "Snow" },
  { codes: [80, 81, 82], icon: "🌦️", label: "Showers" },
  { codes: [95, 96, 99], icon: "⛈️", label: "Thunderstorms" }
];
const UNKNOWN_WEATHER = { icon: "🌡️", label: "Forecast" };

const note = (html, role = "") =>
  `<p class="essential-note"${role ? ` role="${role}"` : ""}>${html}</p>`;

export function weatherSectionHtml(bodyHtml) {
  return `<h2 class="essential-title">Weather</h2>${bodyHtml}`;
}

export const forecastLoadingHtml = () => note("Loading forecast…", "status");

export const forecastUnavailableHtml = () =>
  note("Forecast unavailable right now. Refresh to try again.", "status");

export function forecastNotYetHtml(availableFrom) {
  const date = escapeHtml(formatDate(availableFrom));
  return note(`Forecasts for each city start appearing ${date}, about two weeks before the trip.`);
}

// rows: [{ day, place, forecast }] with forecast from forecastForDate().
export function forecastListHtml(rows, today) {
  if (!rows.length) return note("No forecast available for these days yet.");
  const credit = note(externalLinkHtml("https://open-meteo.com/", "Weather data by Open-Meteo.com"));
  const items = rows.map((row) => forecastRowHtml(row, today)).join("");
  return `<ul class="weather-list">${items}</ul>${credit}`;
}

function forecastRowHtml({ day, place, forecast }, today) {
  const { icon, label } = describeWeather(forecast.weatherCode);
  const dayName = day.date === today ? "Today" : formatDate(day.date);
  return `
    <li class="weather-row">
      <span class="weather-icon" aria-hidden="true">${icon}</span>
      <span class="weather-main"><strong>${escapeHtml(dayName)} · ${escapeHtml(place.short)}</strong>
      <span>${escapeHtml(forecastSummary(label, forecast))}</span></span>
    </li>`;
}

function describeWeather(code) {
  return WEATHER_TYPES.find((type) => type.codes.includes(code)) || UNKNOWN_WEATHER;
}

// "Rain · 66°/55°F (19°/13°C) · 80% rain · Sunset 5:02 PM"
function forecastSummary(label, { high, low, rainChance, sunset }) {
  const temperatures = `${fahrenheit(high)}°/${fahrenheit(low)}°F (${Math.round(high)}°/${Math.round(low)}°C)`;
  const sunsetTime = clockTime(sunset);
  return [
    label,
    temperatures,
    Number.isFinite(rainChance) ? `${rainChance}% rain` : "",
    sunsetTime ? `Sunset ${sunsetTime}` : ""
  ].filter(Boolean).join(" · ");
}

function fahrenheit(celsius) {
  return Math.round(celsius * 9 / 5 + 32);
}

// "2030-06-04T17:02" → "5:02 PM"
function clockTime(isoDateTime) {
  const [hours, minutes] = (isoDateTime || "").split("T")[1]?.split(":").map(Number) || [];
  if (!Number.isFinite(hours)) return "";
  const suffix = hours >= 12 ? "PM" : "AM";
  return `${((hours + 11) % 12) + 1}:${String(minutes).padStart(2, "0")} ${suffix}`;
}
