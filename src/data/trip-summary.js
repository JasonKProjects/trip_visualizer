import { formatDate } from "../utils/dates.js";

const yearOf = (date) => date.slice(0, 4);
const monthDayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const monthDay = (date) => monthDayFormat.format(new Date(`${date}T12:00:00`));

// Header pills: trip.json "summary" if given, otherwise the trip's date
// range and day count from the schedule.
export function tripSummary(settings, schedule) {
  if (Array.isArray(settings.summary)) return settings.summary;
  if (!schedule.length) return [];
  const first = schedule[0].date;
  const last = schedule[schedule.length - 1].date;
  const range = yearOf(first) === yearOf(last)
    ? `${monthDay(first)} – ${monthDay(last)}, ${yearOf(last)}`
    : `${formatDate(first)}, ${yearOf(first)} – ${formatDate(last)}, ${yearOf(last)}`;
  return [
    { icon: "calendar", text: `Trip dates · ${range}` },
    { icon: "bag", text: `${schedule.length} itinerary days` }
  ];
}

// Whether the Today / weather / emergency / hotels block has anything to show.
export function hasEssentials(settings) {
  const { today, weather, hotels } = settings.features;
  return Boolean(today || weather || hotels || settings.emergency);
}
