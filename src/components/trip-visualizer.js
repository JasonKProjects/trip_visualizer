import { loadTrip } from "../data/trip-data.js";
import { hasEssentials, tripSummary } from "../data/trip-summary.js";
import { TripMap } from "../map/trip-map.js";
import { appShellHtml, loadingShellHtml } from "../ui/app-shell-view.js";
import { CurrencyLegend } from "../ui/currency-legend.js";
import { ItineraryPanel } from "../ui/itinerary-panel.js";
import { TripEssentials } from "../ui/trip-essentials.js";
import { todayIso } from "../utils/dates.js";

const MOBILE_LAYOUT = "(max-width: 760px)";
const LOAD_HINT = "Start the page with tools/serve.py and a --trip folder that holds trip.json and schedule.json (see README.md).";

// <trip-visualizer>: loads the trip, builds the page and connects the
// sidebar to the map.
export class TripVisualizer extends HTMLElement {
  async connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;
    this.innerHTML = loadingShellHtml;

    try {
      const trip = await loadTrip();
      this.renderShell(trip);
      this.renderTrip(trip);
    } catch (error) {
      this.showLoadError(error);
    }
  }

  renderShell({ settings, schedule }) {
    document.title = settings.page_title ?? settings.title;
    this.innerHTML = appShellHtml(settings, {
      summary: tripSummary(settings, schedule),
      showEssentials: hasEssentials(settings)
    });
    if (settings.currency) new CurrencyLegend(this.querySelector("#fx-legend"), settings.currency).load();
  }

  renderTrip({ settings, schedule }) {
    this.tripMap = new TripMap(this.querySelector("#map"), schedule);
    this.itinerary = new ItineraryPanel(this.querySelector("#day-cards"), (day) => this.focusDay(day));
    this.itinerary.render(schedule);
    const essentials = this.querySelector("#trip-essentials");
    if (essentials) new TripEssentials(essentials, schedule, todayIso(), (day) => this.selectDay(day), settings).render();
  }

  // Used by the Today card, which sits outside the itinerary list.
  selectDay(day) {
    this.itinerary.setActiveDay(day.date);
    this.focusDay(day);
  }

  focusDay(day) {
    this.tripMap.focusDay(day);
    if (window.matchMedia(MOBILE_LAYOUT).matches) {
      this.querySelector(".map-wrap").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  showLoadError(error) {
    console.error("Unable to initialize the itinerary.", error);
    const reason = error instanceof Error ? error.message : "Unable to initialize the itinerary.";
    this.querySelector("#day-cards").textContent = `${reason} ${LOAD_HINT}`;
  }

  disconnectedCallback() {
    this.tripMap?.destroy();
    this.initialized = false;
  }
}

export function registerTripVisualizer() {
  if (!customElements.get("trip-visualizer")) {
    customElements.define("trip-visualizer", TripVisualizer);
  }
}
