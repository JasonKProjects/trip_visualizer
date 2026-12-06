# Trip folder format

A trip is a folder of JSON files. The app never contains trip data: start the
server with `--trip <folder>` and it serves that folder at `/trip/`.

```
my-trip/
  trip.json       required  titles, header, features and display settings
  schedule.json   required  one object per day
  places.json     optional  airports, destinations and name aliases (map pins)
  routes.json     optional  flights, overland routes and stays (map lines)
  hotels.json     optional  booked hotels (taxi cards)
  itinerary.pdf   optional  built by tools/build_itinerary_pdf.py
```

Keep trip folders **outside this repository** (for example in a sibling
`my-trips/` folder). `trips/example/` is the only trip that belongs in git.
Copy it to start a new trip.

Dates are ISO calendar dates (`"2030-06-04"`). Text is shown as written and
always HTML-escaped. Never put confirmation numbers, guest names, payment
details or account information in any trip file.

---

## schedule.json

An array of day objects in date order, one per day.

| Field | Meaning |
|---|---|
| `date` | `YYYY-MM-DD`, required |
| `city` | Where that night is spent. Selecting the day card focuses this place's map pin. |
| `start_city`, `end_city` | Travel days: shown as "Start → End" on the card |
| `route_id` | The `id` of a flight or overland route traveled that day (used for its popup, and to focus the map when `city` has no pin) |
| `morning`, `midday`, `evening` | Arrays of plan items |
| `day_trips` | Plan items for half- to full-day trips; always listed in the city popup |
| `key_locations`, `must_see` | Strings or plan items; listed in the city popup |
| `locations` | Extra place names the day touches (match place names or aliases) |
| `summary` | One-line description of the day |
| `links` | `[{ "label", "url" }]` reference links shown on the day card and in the PDF |
| `ai_suggestions` | Optional, last field: plan items that are ideas, not bookings. Shown collapsed at the bottom of the card. |

A **plan item** is either a string or `{ "title": "...", "details": "..." }`.

## places.json

```json
{
  "airports": { "LIS": { "name": "Lisbon Humberto Delgado Airport", "short": "Lisbon Airport", "lat": 38.7742, "lng": -9.1342, "type": "airport", "airportInfo": { "label": "...", "url": "..." } } },
  "destinations": { "Lisbon": { "name": "Lisbon", "short": "Lisbon", "lat": 38.7223, "lng": -9.1393, "type": "city" } },
  "aliases": { "BOS": ["Boston"] }
}
```

- Keys are the codes used everywhere else (schedule names match a code, a
  `name`, a `short` name, or an alias).
- `type`: `airport`, `city`, or `mountain` (a stop on a mountain route,
  drawn as a triangle). Cities become **Overnight stay** pins when a stay in
  `routes.json` lists them, otherwise **Visit / day trip** pins.
- Only add pins for places the itinerary actually names. Never guess a pin for
  an unspecified destination.
- Longitudes may be shifted by ±360° to keep long routes continuous (for
  example a Pacific-centered map with Asian longitudes around −220). The app
  converts back to real longitudes for weather lookups.

## routes.json

```json
{
  "flights": [ { "id": "outbound", "kind": "flight", "date": "SUN, JUN 2", "title": "...", "subtitle": "...", "locations": ["BOS", "LIS"], "color": "outbound", "detail": "...", "seat": { "description": "...", "links": [] }, "lounge": [ { "airport": "BOS", "label": "...", "url": "..." } ] } ],
  "overland": [ { "id": "lisbonPorto", "kind": "train", "title": "...", "locations": ["Lisbon", "Porto"], "color": "overnight", "detail": "...", "links": [] } ],
  "stays": [ { "id": "lisbon", "kind": "stay", "title": "Lisbon", "locations": ["Lisbon"], "color": "city", "detail": "..." } ]
}
```

- `locations`: place codes from `places.json`, in travel order.
- Flights and trains are drawn as gentle curves. Add `"shape": "stops"` to draw
  straight segments through every stop (a multi-stop mountain route, or an
  unconfirmed "schematic" transfer).
- `kind` for overland routes: `train`, `mountain`, or any kind you list in
  `trip.json` `popups.route_kinds` (for example `transfer`).
- `color`: a key of the palette (see `trip.json` `palette`).
- `links`, `seat.links`, `lounge`: shown as links in the route or airport popup.

## hotels.json

Booked hotels only. Each one becomes a button in "Hotels · taxi cards".

| Field | Meaning |
|---|---|
| `city`, `name` | Required |
| `name_local` | Hotel name in the local language |
| `check_in`, `check_out` | `YYYY-MM-DD` |
| `address` | Address in your language |
| `address_local` | Address in the local language, shown large for taxi drivers. Take it from the booking or the hotel's official site; never invent missing parts. |
| `phone` | International format |
| `local_address_needed` | `false` for stays that don't need a local-language card (e.g. at home) |
| `source_note` | Where the address came from (not shown) |

## trip.json

Everything is optional except `title`. Omitted settings use the defaults
shown here.

```json
{
  "title": "Lisbon & Porto",
  "page_title": "Lisbon & Porto — Example Trip",
  "eyebrow": "Example trip",
  "intro": "One-line description under the title.",
  "summary": [ { "icon": "calendar", "text": "Trip dates · Jun 2 – Jun 8, 2030" }, { "icon": "bag", "text": "7 itinerary days" } ],
  "luggage": "1 Carry-On each",
  "footer": "Footer line",
  "pdf": { "file": "itinerary.pdf", "download_name": "my-trip.pdf" },
  "features": { "today": true, "weather": true, "hotels": true },
  "currency": { "home": "USD", "home_name": "US dollar", "local": "EUR", "local_name": "Euro", "local_symbol": "€", "amounts": [1, 10, 50, 100, 500], "fallback_range": [0.85, 0.95] },
  "emergency": { "title": "Emergency · Portugal", "quick": [ { "label": "Police, fire & ambulance", "number": "112", "tel": "112" } ], "contacts": [], "links": [], "note": "", "checked_note": "" },
  "taxi_card": { "lang": "pt", "ask": "Para esta morada, por favor.", "hint": "“To this address, please.” Show this to a taxi driver or front desk.", "list_note": "...", "empty_note": "...", "missing_note": "..." },
  "map": { "day_zoom": 7, "legend": { "overnight": "Overnight stay", "visit": "Visit / day trip", "mountain": "Mountain route stop", "airport": "Airport" } },
  "popups": {
    "default_summary": "{city} is a stop on your trip.",
    "visit_dates_heading": "Visit dates",
    "stay_itinerary": true,
    "place_matching": "text",
    "route_kinds": { "train": { "tag": "Daily plan", "fallback_tag": "Overland journey" }, "mountain": { "tag": "Daily plan", "fallback_tag": "Overland journey" } }
  },
  "palette": { "outbound": "#d6755c", "city": "#738d78", "overnight": "#5146a2", "visit": "#6386a1", "mountain": "#c39445" }
}
```

| Setting | Meaning |
|---|---|
| `summary` | Header pills. Omit it to show the date range and day count from `schedule.json`. `icon`: `calendar` or `bag`. |
| `pdf` | Adds the "Download itinerary (PDF)" link. Build the file with `tools/build_itinerary_pdf.py`. |
| `features.today` | A copy of today's card at the top during the trip. Preview with `?today=YYYY-MM-DD`. |
| `features.weather` | Open-Meteo forecast for the next few overnight cities (shows about two weeks before the trip). |
| `features.hotels` | The "Hotels · taxi cards" section and `hotels.json`. |
| `currency` | Live home → local exchange box (ISO codes). `fallback_range` is shown only when the rate services are unreachable. Omit to hide. |
| `emergency` | Emergency numbers box. Omit to hide. `quick` items show as buttons; `contacts` and `links` are in a collapsed list. |
| `taxi_card` | Local-language wording for hotel taxi cards. `lang` is the language code of `name_local`/`address_local`. |
| `map.day_zoom` | Zoom level when a day card focuses a city. |
| `map.legend` | Legend labels. Only categories that appear on the map get a toggle. |
| `popups.default_summary` | City popup text when nothing else applies. `{city}` is replaced. |
| `popups.visit_dates_heading` | Heading for the dates of places you visit but don't sleep in. |
| `popups.stay_itinerary` | Show a stay's day-by-day plans in its popup when it has no day trips or highlights. |
| `popups.place_matching` | `text`: schedule entries match a place when their text mentions it. `exact`: names must match exactly. |
| `popups.route_kinds` | Which overland route kinds get a popup. `tag` labels a route traveled on a scheduled day; `fallback_tag` labels one that isn't; `show_detail: true` also shows the route's `detail`. |
| `palette` | Colors by key. Routes and stays pick a key with `color`. |
