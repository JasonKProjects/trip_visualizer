import { createDayCard } from "./day-card.js";

// The chronological list of day cards and which one is selected.
export class ItineraryPanel {
  constructor(container, onSelectDay) {
    this.container = container;
    this.onSelectDay = onSelectDay;
  }

  render(schedule) {
    const cards = schedule.map((day) => createDayCard(day, () => this.selectDay(day)));
    this.container.replaceChildren(...cards);
  }

  selectDay(day) {
    this.setActiveDay(day.date);
    this.onSelectDay(day);
  }

  setActiveDay(date) {
    this.container.querySelectorAll(".day-card").forEach((card) => {
      markCardActive(card, card.dataset.date === date);
    });
  }
}

function markCardActive(card, isActive) {
  const button = card.querySelector(".day-card-select");
  card.classList.toggle("is-active", isActive);
  if (isActive) button.setAttribute("aria-current", "date");
  else button.removeAttribute("aria-current");
}
