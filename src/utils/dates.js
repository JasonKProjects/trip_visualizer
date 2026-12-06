// Schedule dates are ISO calendar dates ("2030-06-04"). Noon avoids
// time-zone rollovers when they are turned into Date objects.
const toNoon = (date) => new Date(`${date}T12:00:00`);

const weekdayFormat = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });
const monthDayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const dayOfMonthFormat = new Intl.DateTimeFormat("en-US", { day: "numeric" });

// "Tue, Jun 4"
export function formatDate(date) {
  return weekdayFormat.format(toNoon(date));
}

// "Jun 4"
export function formatMonthDay(date) {
  return monthDayFormat.format(toNoon(date));
}

// "Jun 3–6", "Jun 29–Jul 2", or "Jun 4" for a single day.
export function formatDateRange(first, last) {
  if (first === last) return formatMonthDay(first);
  const sameMonth = first.slice(0, 7) === last.slice(0, 7);
  const end = sameMonth ? dayOfMonthFormat.format(toNoon(last)) : formatMonthDay(last);
  return `${formatMonthDay(first)}–${end}`;
}

export function addDays(date, count) {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + count);
  return value.toISOString().slice(0, 10);
}

// Groups schedule days into runs of consecutive calendar dates.
export function consecutiveDayRanges(days) {
  const sortedDays = [...days].sort((first, second) => first.date.localeCompare(second.date));
  const ranges = [];
  sortedDays.forEach((day) => {
    const range = ranges[ranges.length - 1];
    const previousDay = range?.days[range.days.length - 1];
    if (previousDay && addDays(previousDay.date, 1) === day.date) range.days.push(day);
    else ranges.push({ days: [day] });
  });
  return ranges;
}

// The device's local calendar date, so "today" follows the traveler's
// time zone. Add ?today=YYYY-MM-DD to the page URL to preview another day.
export function todayIso() {
  return todayOverride() || toLocalIsoDate(new Date());
}

function todayOverride() {
  const override = new URLSearchParams(window.location.search).get("today");
  return override && /^\d{4}-\d{2}-\d{2}$/.test(override) ? override : null;
}

function toLocalIsoDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}
