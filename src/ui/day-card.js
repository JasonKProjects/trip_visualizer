import { htmlToElement } from "../utils/dom.js";
import { aiSuggestionsHtml, dayCardContentHtml, dayCardLabel, dayLinksHtml } from "./day-card-view.js";

// Builds one day card: a map-selection button, then any reference links and
// the AI-suggestion disclosure. Both sit outside the button so interactive
// controls are never nested.
export function createDayCard(day, onSelect) {
  const card = document.createElement("article");
  card.className = "day-card";
  card.dataset.date = day.date;
  card.append(createSelectButton(day, onSelect));

  [dayLinksHtml(day.links), aiSuggestionsHtml(day.ai_suggestions)]
    .filter(Boolean)
    .forEach((html) => card.append(htmlToElement(html)));
  return card;
}

function createSelectButton(day, onSelect) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "day-card-select";
  button.setAttribute("aria-label", dayCardLabel(day));
  button.innerHTML = dayCardContentHtml(day);
  button.addEventListener("click", onSelect);
  return button;
}
