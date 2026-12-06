import { mapsSearchUrl, needsLocalAddress } from "../data/hotel-info.js";
import { trip } from "../data/trip-data.js";
import { formatMonthDay } from "../utils/dates.js";
import { escapeHtml, externalLinkHtml } from "../utils/html.js";

export const HOTEL_DIALOG_TITLE_ID = "hotel-dialog-title";

// "Lisbon · Jun 3 – Jun 6"
function hotelMeta(hotel) {
  const stay = hotel.check_in && hotel.check_out
    ? `${formatMonthDay(hotel.check_in)} – ${formatMonthDay(hotel.check_out)}`
    : "";
  return [hotel.city, stay].filter(Boolean).join(" · ");
}

// Collapsed "Hotels · taxi cards" section with one button per hotel.
export function hotelSectionHtml(hotels) {
  return `
    <details class="essential-more hotel-details">
      <summary>Hotels · taxi cards (${hotels.length})</summary>
      ${hotels.length ? hotelListHtml(hotels) : noHotelsHtml()}
    </details>`;
}

function hotelListHtml(hotels) {
  return `
    <ul class="hotel-list">${hotels.map(hotelButtonHtml).join("")}</ul>
    <p class="essential-note">${escapeHtml(trip.settings.taxi_card.list_note)}</p>`;
}

function hotelButtonHtml(hotel, index) {
  return `
    <li><button type="button" class="hotel-button" data-hotel-index="${index}" aria-haspopup="dialog">
      <strong>${escapeHtml(hotel.name)}</strong>
      <span>${escapeHtml(hotelMeta(hotel))}</span>
    </button></li>`;
}

function noHotelsHtml() {
  return `<p class="essential-note">${escapeHtml(trip.settings.taxi_card.empty_note)}</p>`;
}

// Full taxi card shown in the modal dialog.
export function hotelDialogHtml(hotel) {
  return `
    <div class="hotel-dialog-body">
      ${dialogHeadHtml(hotel)}
      ${hotel.address_local ? taxiAddressHtml(hotel.address_local) : missingLocalAddressHtml(hotel)}
      ${hotel.address ? `<p class="hotel-address">${escapeHtml(hotel.address)}</p>` : ""}
      ${hotelActionsHtml(hotel)}
      <button type="button" class="hotel-dialog-done" data-close-dialog>Close</button>
    </div>`;
}

function dialogHeadHtml(hotel) {
  const localName = hotel.name_local
    ? `<p class="hotel-name-local"${langAttribute()}>${escapeHtml(hotel.name_local)}</p>`
    : "";
  return `
    <div class="hotel-dialog-head">
      <div>
        <p class="hotel-meta">${escapeHtml(hotelMeta(hotel))}</p>
        <h2 id="${HOTEL_DIALOG_TITLE_ID}">${escapeHtml(hotel.name)}</h2>
        ${localName}
      </div>
      <button type="button" class="hotel-dialog-close" data-close-dialog aria-label="Close hotel card">×</button>
    </div>`;
}

// lang="…" for local-language text, from trip.json "taxi_card.lang".
function langAttribute() {
  const lang = trip.settings.taxi_card.lang;
  return lang ? ` lang="${escapeHtml(lang)}"` : "";
}

// The local-language address, large, with the trip's "To this address,
// please." phrase above it (trip.json "taxi_card").
function taxiAddressHtml(addressLocal) {
  const { ask, hint } = trip.settings.taxi_card;
  const askLine = ask ? `<p class="hotel-taxi-ask"${langAttribute()}>${escapeHtml(ask)}</p>` : "";
  return `
    <div class="hotel-taxi">
      ${askLine}
      <p class="hotel-address-local"${langAttribute()}>${escapeHtml(addressLocal)}</p>
      <p class="hotel-taxi-hint">${escapeHtml(hint)}</p>
    </div>`;
}

function missingLocalAddressHtml(hotel) {
  if (!needsLocalAddress(hotel)) return "";
  return `<p class="hotel-no-address">${escapeHtml(trip.settings.taxi_card.missing_note)}</p>`;
}

function hotelActionsHtml(hotel) {
  const mapsUrl = mapsSearchUrl(hotel);
  const call = hotel.phone ? `<a href="tel:${escapeHtml(hotel.phone)}">Call ${escapeHtml(hotel.phone)}</a>` : "";
  const map = mapsUrl ? externalLinkHtml(mapsUrl, "Open in Google Maps") : "";
  return `<p class="hotel-actions">${call} ${map}</p>`;
}
