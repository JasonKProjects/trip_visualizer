import { escapeHtml } from "../utils/html.js";

// Page layout built from trip.json settings. Components fill the elements
// with ids. Optional parts (luggage, currency box, PDF link, essentials)
// appear only when the trip sets them.

const icon = (paths) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${paths}</svg>`;

const ICONS = {
  calendar: icon('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18"/>'),
  bag: icon('<path d="M5 7h14l1 14H4L5 7Zm4 0V4a3 3 0 0 1 6 0v3"/>'),
  download: icon('<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>')
};

function pillHtml({ icon: iconName, text }) {
  return `<span class="pill">${ICONS[iconName] ?? ""} ${escapeHtml(text)}</span>`;
}

function currencyBoxHtml(currency) {
  if (!currency) return "";
  const label = `${currency.home_name ?? currency.home} to ${currency.local_name ?? currency.local} conversions`;
  return `<section class="fx-legend" id="fx-legend" aria-label="${escapeHtml(label)}"></section>`;
}

function sidebarHeadHtml(settings, summary) {
  const luggage = settings.luggage
    ? `<div class="luggage">🧳 <strong>${escapeHtml(settings.luggage)}</strong></div>`
    : "";
  return `
  <header class="sidebar-head">
    <p class="eyebrow">${escapeHtml(settings.eyebrow)}</p>
    <h1>${escapeHtml(settings.title)}</h1>
    <p class="intro">${escapeHtml(settings.intro)}</p>
    <div class="summary">${summary.map(pillHtml).join("")}</div>
    ${luggage}
    ${currencyBoxHtml(settings.currency)}
  </header>`;
}

function downloadHtml(pdf) {
  if (!pdf) return "";
  return `
  <div class="trip-download">
    <a class="pill download-pill" href="./trip/${escapeHtml(pdf.file)}" download="${escapeHtml(pdf.download_name ?? pdf.file)}">
      ${ICONS.download} Download itinerary (PDF)
    </a>
  </div>`;
}

function timelineHtml(showEssentials) {
  const essentials = showEssentials ? '<div id="trip-essentials" class="trip-essentials"></div>' : "";
  return `
  <div class="trip-label"><span>The itinerary</span><span>Tap a day to locate it ↗</span></div>
  <nav class="timeline" id="timeline" aria-label="Chronological itinerary">
    ${essentials}
    <div id="day-cards"></div>
  </nav>`;
}

// summary: [{ icon, text }] header pills; showEssentials: render the
// Today / weather / emergency / hotels block.
export function appShellHtml(settings, { summary, showEssentials }) {
  return `
  <main class="app">
    <aside class="sidebar" aria-label="Trip itinerary">
      ${sidebarHeadHtml(settings, summary)}
      ${downloadHtml(settings.pdf)}
      ${timelineHtml(showEssentials)}
      <footer class="sidebar-foot">${escapeHtml(settings.footer)}</footer>
    </aside>
    <section class="map-wrap" aria-label="Interactive map of the trip">
      <div id="map" role="application" aria-label="Interactive itinerary map"></div>
    </section>
  </main>`;
}

// Shown before the trip loads, and in place of the itinerary if it fails.
export const loadingShellHtml = `
  <main class="app">
    <aside class="sidebar" aria-label="Trip itinerary">
      <nav class="timeline" id="timeline" aria-label="Chronological itinerary"><div id="day-cards"></div></nav>
    </aside>
    <section class="map-wrap" aria-label="Interactive map of the trip">
      <div id="map" role="application" aria-label="Interactive itinerary map"></div>
    </section>
  </main>`;
