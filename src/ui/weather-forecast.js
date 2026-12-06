import { fetchDailyForecasts, forecastForDate, planForecast } from "../data/weather-forecast.js";
import {
  forecastListHtml,
  forecastLoadingHtml,
  forecastNotYetHtml,
  forecastUnavailableHtml,
  weatherSectionHtml
} from "./weather-forecast-view.js";

// Shows the overnight city's forecast for today and the next few trip days.
export class WeatherForecast {
  constructor(container, schedule, today) {
    this.container = container;
    this.schedule = schedule;
    this.today = today;
  }

  async load() {
    const plan = planForecast(this.schedule, this.today);
    if (plan.status === "hidden") this.container.hidden = true;
    else if (plan.status === "too-early") this.render(forecastNotYetHtml(plan.availableFrom));
    else await this.loadForecasts(plan.days);
  }

  async loadForecasts(days) {
    this.render(forecastLoadingHtml());
    try {
      const forecasts = await fetchDailyForecasts(days.map(({ place }) => place));
      this.render(forecastListHtml(forecastRows(days, forecasts), this.today));
    } catch (error) {
      console.warn("Weather forecast unavailable.", error);
      this.render(forecastUnavailableHtml());
    }
  }

  render(bodyHtml) {
    this.container.hidden = false;
    this.container.innerHTML = weatherSectionHtml(bodyHtml);
  }
}

// Pairs each day with its forecast, dropping days Open-Meteo did not cover.
function forecastRows(days, forecasts) {
  return days
    .map(({ day, place }) => ({ day, place, forecast: forecastForDate(forecasts.get(place.short), day.date) }))
    .filter((row) => row.forecast);
}
