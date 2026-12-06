import { trip } from "../data/trip-data.js";
import { createElement } from "../utils/dom.js";
import { HOTEL_DIALOG_TITLE_ID, hotelDialogHtml, hotelSectionHtml } from "./hotel-cards-view.js";

// "Hotels · taxi cards" section. Each hotel button opens its taxi card in a
// modal dialog that closes with ×, Close, Esc, or a backdrop click.
export function createHotelSection() {
  const section = createElement("section", {
    className: "essential",
    label: "Hotels",
    html: hotelSectionHtml(trip.hotels)
  });
  if (trip.hotels.length) attachHotelDialog(section);
  return section;
}

function attachHotelDialog(section) {
  const dialog = createElement("dialog", { className: "hotel-dialog" });
  dialog.setAttribute("aria-labelledby", HOTEL_DIALOG_TITLE_ID);
  section.append(dialog);
  section.addEventListener("click", (event) => openClickedHotel(event, dialog));
  dialog.addEventListener("click", (event) => closeOnDismiss(event, dialog));
}

function openClickedHotel(event, dialog) {
  const button = event.target.closest("[data-hotel-index]");
  if (!button) return;
  dialog.innerHTML = hotelDialogHtml(trip.hotels[Number(button.dataset.hotelIndex)]);
  dialog.showModal();
}

// The body wrapper fills the dialog, so only backdrop clicks target the
// dialog element itself.
function closeOnDismiss(event, dialog) {
  const isCloseButton = event.target.closest("[data-close-dialog]");
  if (isCloseButton || event.target === dialog) dialog.close();
}
