# Map and UI conventions

## Project structure

- `index.html` is the document shell. `src/main.js` registers
  `<trip-visualizer>` (`src/components/trip-visualizer.js`), which loads the
  trip and connects the sidebar to the map. Keep it a coordinator, not a
  presentation module.
- `src/data/` holds DOM-free logic: loading the trip (`trip-data.js`), place
  lookup, routes, day plans, exchange rates, weather. **No trip data lives in
  the app**; it all comes from the trip folder (see
  [trip-format.md](trip-format.md)).
- `src/map/` renders the Leaflet map; `src/ui/` renders the sidebar;
  `src/utils/` has shared helpers; `src/styles.css` imports the per-area
  partials in `src/styles/` (keep `responsive.css` last).
- **View/logic split:** each UI piece has a `*-view.js` module that only
  builds HTML (`hotel-cards-view.js`, `popup-view.js`, `map-legend-view.js`)
  beside a same-named module for events, state and Leaflet (`hotel-cards.js`,
  `popup-content.js`, `map-legend.js`). Keep new work in this pattern: short
  functions, one concern per file.
- Anything that differs between trips belongs in `trip.json` settings or the
  trip's data, never in code.

## Map behavior

- Every map has a visible legend with an accessible, checked-by-default toggle
  for each marker category that appears. Unchecking hides that category;
  checking it restores it.
- The Airport toggle also hides flight paths and their direction arrows. The
  Overnight stay toggle also hides the overland paths between overnight cities.
- Overnight stay markers and city-to-city overland paths use the
  color-blind-friendly indigo `#5146a2`; avoid red/green distinctions.
  Specialized routes (mountain routes) keep their own look.
- Selecting a day card, including a travel day, moves the map to the place
  where that night is spent and opens its popup. Route lines keep their own
  popups. Only when that night's city has no pin does the map fall back to the
  day's route, then another matching place.
- City and stay popups always show the overall summary for that place: its
  date ranges first (consecutive days merged, gaps kept as separate ranges),
  then day trips and highlights. Never replace a pin's popup with one day's
  plan.
- Show every `day_trips` entry in the relevant city popup with its date and
  details. Don't invent a venue, timing or transport, and don't pin an
  unspecified destination.
- Airport popups list each flight's date, title, route, timing and detail,
  seat and lounge links for that airport, and the airport information link.

## Sidebar

- The top of the itinerary can hold a Today copy of the current day's card
  (device-local date; preview with `?today=YYYY-MM-DD`), an Open-Meteo
  weather and sunset forecast, emergency contacts, and a collapsed "Hotels ·
  taxi cards (N)" section whose buttons open each hotel's taxi card in a native
  `<dialog>` (closes with ×, Close, Esc or a backdrop click).
- A day card's `links` show below its selection button and above any AI
  suggestions, never inside the button. Optional `ai_suggestions` show in a
  collapsed `<details>` labeled "Optional AI suggestions" at the bottom of the
  card.

## Safety and accessibility

- Escape all dynamic text and attributes with `src/utils/html.js`. External
  links opening in a new tab use `rel="noopener noreferrer"`.
- Keep the 760px responsive breakpoint, semantic controls, accessible labels,
  visible focus styles and reduced-motion handling.
- Reuse the existing CSS custom properties, typography and spacing.
