// Section shells for the top of the itinerary. Each section's content comes
// from its own view module.

export const TODAY_HEADING_HTML = '<h2 class="essential-title today-title">Today</h2>';

export const ESSENTIAL_SECTIONS = {
  today: { className: "today-section", label: "Today" },
  weather: { className: "essential", label: "Weather forecast" },
  emergency: { className: "essential essential-emergency", label: "Emergency contacts" }
};
