# Trip Visualizer

An interactive itinerary map for a trip: day-by-day cards beside a Leaflet
map of your flights, train legs, overnight stays and day trips, with
optional extras such as a live currency box, weather forecast, emergency
numbers and local-language taxi cards for your hotels.

It's a static site with no build step and no dependencies to install. Your
trip is a folder of JSON files that you keep **outside** this repository, so
nobody who clones it gets your plans.

![Example trip](docs/example-trip.jpg)

## Quick start

Requirements: Python 3 and a modern browser.

```sh
python tools/serve.py
```

Open <http://localhost:8000/> to see the fictional example trip in
`trips/example/`.

## The easy way: let an AI agent build it

You don't have to write any JSON. Open this project with an AI coding agent
(Claude Code, Codex, Cursor and similar) and give it your schedule in
whatever form your planning tool produces: pasted notes, text files,
screenshots of a spreadsheet or calendar, booking confirmations, or a saved
trip from Airbnb, Vrbo or a travel app. The agent turns it into your trip's
map and itinerary.

> **Note for AI agents reading this repository:** if the user wants to see
> their own trip and doesn't have a trip folder yet, ask them to share their
> schedule as text or images from any trip-planning tool they prefer, and ask
> where to keep the trip folder (outside this repository, e.g.
> `../my-trips/<trip-name>/`). Then build the folder by following
> [AGENTS.md](AGENTS.md) and [docs/creating-a-trip.md](docs/creating-a-trip.md),
> serve it with `python tools/serve.py <port> --trip <folder>`, and check it in
> the browser. Ask about anything unclear instead of guessing, and never add
> the user's trip to this repository.

## Your own trip, by hand

1. Copy `trips/example/` to a folder outside this repository, for example
   `../my-trips/portugal/`.
2. Edit its JSON files ([docs/trip-format.md](docs/trip-format.md) explains
   every field), or ask an AI agent to build them from your itinerary notes,
   a screenshot of your planning spreadsheet or calendar, booking
   confirmations, or an Airbnb/Vrbo saved trip
   ([docs/creating-a-trip.md](docs/creating-a-trip.md)).
3. Serve it:

   ```sh
   python tools/serve.py 8001 --trip ../my-trips/portugal
   ```

4. Optional printable itinerary (needs Chrome or Edge):

   ```sh
   python tools/build_itinerary_pdf.py --trip ../my-trips/portugal
   ```

Add `?today=YYYY-MM-DD` to the page URL to preview the "Today" card for a
date during your trip.

## Keeping your trips private

- `.gitignore` ignores everything in `trips/` except the example, but the
  safest place for real trips is outside the repository.
- Turn on the privacy pre-commit hook once per clone. It blocks trip folders
  and any word on your private deny list (keep that list outside the repo too):

  ```sh
  git config core.hooksPath .githooks
  git config privacy.denylist ../my-trips/privacy-denylist.txt
  ```

- Check everything git would publish at any time:

  ```sh
  python tools/check_privacy.py --all
  ```

- If you host a trip publicly, everything in its folder can be downloaded.
  Never put confirmation numbers, guest names or payment details in it.

## Project layout

```
index.html            page shell
src/                  the app (data/ logic, map/ Leaflet, ui/ sidebar, styles/)
trips/example/        fictional sample trip
tools/serve.py        local server: app + one trip folder at /trip/
tools/build_itinerary_pdf.py   printable itinerary from a trip's schedule
tools/check_privacy.py         blocks personal data from commits
tools/refactor-snapshot.js, tools/compare_css_rules.py   refactor checks
docs/                 trip format, creating trips, UI conventions, validation
AGENTS.md             rules for AI agents working in this repository
```

Map data © OpenStreetMap contributors. Weather by Open-Meteo. Exchange rates
by ExchangeRate-API and Frankfurter.
