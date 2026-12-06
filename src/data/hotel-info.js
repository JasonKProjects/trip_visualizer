// Derived facts about entries in hotels.json.

// Stays that don't need a local-language taxi address (for example a
// layover in your home country) set "local_address_needed": false.
export function needsLocalAddress(hotel) {
  return hotel.local_address_needed !== false;
}

// Google Maps search link, preferring the local-language address.
export function mapsSearchUrl(hotel) {
  const query = hotel.address_local || hotel.address;
  if (!query) return "";
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
