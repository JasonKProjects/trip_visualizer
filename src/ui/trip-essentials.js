import { createElement } from "../utils/dom.js";
import { createDayCard } from "./day-card.js";
import { emergencySectionHtml } from "./emergency-view.js";
import { createHotelSection } from "./hotel-cards.js";
import { ESSENTIAL_SECTIONS, TODAY_HEADING_HTML } from "./trip-essentials-view.js";
import { WeatherForecast } from "./weather-forecast.js";

// Top-of-itinerary block: today's card (only during the trip), weather,
// emergency contacts, and hotel taxi cards. trip.json "features" and
// "emergency" decide which parts appear.
export class TripEssentials {
  constructor(container, schedule, today, onSelectDay, settings) {
    this.container = container;
    this.schedule = schedule;
    this.today = today;
    this.onSelectDay = onSelectDay;
    this.settings = settings;
  }

  render() {
    const { features, emergency } = this.settings;
    this.container.replaceChildren();
    if (features.today) this.appendTodayCard();
    if (features.weather) this.appendWeather();
    if (emergency) {
      this.container.append(createElement("section", { ...ESSENTIAL_SECTIONS.emergency, html: emergencySectionHtml(emergency) }));
    }
    if (features.hotels) this.container.append(createHotelSection());
  }

  appendTodayCard() {
    const todayDay = this.schedule.find((day) => day.date === this.today);
    if (!todayDay) return;
    const card = createDayCard(todayDay, () => this.onSelectDay(todayDay));
    card.classList.add("is-today");
    const section = createElement("section", { ...ESSENTIAL_SECTIONS.today, html: TODAY_HEADING_HTML });
    section.append(card);
    this.container.append(section);
  }

  // Hidden until the forecast decides it has something to show.
  appendWeather() {
    const section = createElement("section", ESSENTIAL_SECTIONS.weather);
    section.hidden = true;
    this.container.append(section);
    new WeatherForecast(section, this.schedule, this.today).load();
  }
}
