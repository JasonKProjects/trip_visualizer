// Refactor comparison check for trip map projects.
//
// Paste this whole file into the browser (the Claude browser pane's
// javascript tool, or DevTools console) on a served trip page, e.g.
// http://localhost:8000/. Set the mode on the first line:
//   "save"    before a refactor: records what the page renders
//   "compare" after the refactor: diffs the current page against the save
//   "refresh" re-downloads every file the page loaded and reloads it
//   "clear"   removes the saved baseline
// Run "refresh" before "save" and before "compare": a normal reload can
// reuse old browser copies of edited files, which hides real changes.
//
// What it records (sections missing on a trip are skipped):
//   - sidebar markup: header, labels, footer, day cards, trip essentials
//   - the trip folder's JSON files (trip, places, routes, hotels, schedule)
//   - the popup for every day card, city marker, airport marker, route line
//   - marker icons, route-line shape/style, legend markup and toggles
//   - hotel taxi-card dialogs, active-card state after a click
// Whitespace between tags is ignored so reformatted templates still match;
// trip data values must match exactly.
// Live data (exchange rate numbers, weather rows) is masked or skipped.

var REFACTOR_MODE = "compare";

await (async function refactorSnapshot(mode) {
  const STORAGE_KEY = "refactor-snapshot";
  if (mode === "clear") {
    localStorage.removeItem(STORAGE_KEY);
    return "baseline cleared";
  }
  if (mode === "refresh") {
    // Re-download every same-origin file this page loaded, then reload, so
    // old browser copies can't stand in for edited files.
    const urls = new Set([location.pathname, ...performance.getEntriesByType("resource")
      .map((entry) => new URL(entry.name))
      .filter((url) => url.origin === location.origin)
      .map((url) => url.pathname)]);
    const statuses = await Promise.all([...urls].map((url) => fetch(url, { cache: "reload" }).then((r) => r.status)));
    setTimeout(() => location.reload(), 50);
    return { refreshed: urls.size, failed: statuses.filter((status) => status !== 200).length };
  }

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const root = document.querySelector("trip-visualizer");
  const tripMap = root?.tripMap;
  if (!tripMap) return "No <trip-visualizer> with a tripMap on this page.";
  await wait(2500); // let async boxes (rates, weather) settle

  const snap = {};
  const outer = (selector) => root.querySelector(selector)?.outerHTML ?? null;
  const inner = (selector) => root.querySelector(selector)?.innerHTML ?? null;

  // ---- Sidebar markup ----
  const head = root.querySelector(".sidebar-head")?.cloneNode(true);
  head?.querySelector("#fx-legend")?.replaceChildren();
  snap.head = head?.outerHTML ?? null;
  snap.download = outer(".trip-download");
  snap.label = outer(".trip-label");
  snap.foot = outer(".sidebar-foot");
  snap.dayCards = inner("#day-cards") ?? inner("#timeline");
  const essentials = root.querySelector("#trip-essentials")?.cloneNode(true);
  essentials?.querySelectorAll(".weather-list").forEach((list) => list.replaceChildren());
  snap.essentials = essentials?.innerHTML ?? null;
  snap.fxTitle = root.querySelector(".fx-title")?.textContent.replace(/[\d.,]+/g, "#") ?? null;

  // ---- Trip data files ----
  snap.data = {};
  for (const name of ["trip.json", "places.json", "routes.json", "hotels.json", "schedule.json"]) {
    const response = await fetch(`./trip/${name}`, { cache: "no-cache" });
    snap.data[name] = response.ok ? await response.json() : `missing (${response.status})`;
  }

  // ---- Map ----
  const map = tripMap.map;
  const popup = () => {
    const open = map._popup;
    if (!open || !map.hasLayer(open)) return null;
    const { lat, lng } = open.getLatLng();
    return { content: open.getContent(), at: [lat.toFixed(4), lng.toFixed(4)], maxHeight: open.options.maxHeight };
  };
  const afterClose = (action) => { map.closePopup(); action(); return popup(); };
  snap.legend = outer(".map-legend");
  snap.days = tripMap.schedule.map((day) => [day.date, afterClose(() => tripMap.focusDay(day))]);
  snap.cities = [...tripMap.cityMarkers.markers].map(([code, marker]) =>
    [code, afterClose(() => marker.fire("click")), marker.options.icon.options.html]);
  snap.airports = [...tripMap.airportMarkers.markers].map(([code, marker]) =>
    [code, afterClose(() => marker.fire("click")), marker.options.icon.options.html]);
  snap.routes = [...tripMap.routeLayers].map(([id, line]) => {
    const points = line.getLatLngs();
    const shape = [points.length, JSON.stringify(points[Math.floor(points.length / 2)] ?? null)];
    const style = [line.options.color, line.options.weight, line.options.dashArray];
    return [id, afterClose(() => line.fire("click", { latlng: window.L.latLng(10, 20) })), shape, style];
  });
  const countLayers = () => { let count = 0; map.eachLayer(() => count++); return count; };
  const setChecked = (checkbox, checked) => {
    checkbox.checked = checked;
    checkbox.dispatchEvent(new Event("change", { bubbles: true }));
  };
  snap.toggles = [...root.querySelectorAll("[data-marker-category]")].map((checkbox) => {
    const before = countLayers();
    setChecked(checkbox, false);
    const hidden = countLayers();
    setChecked(checkbox, true);
    return [checkbox.dataset.markerCategory, before, hidden, countLayers()];
  });
  map.closePopup();

  // ---- Hotel dialogs and card selection ----
  snap.hotels = [...root.querySelectorAll("[data-hotel-index]")].map((button) => {
    button.click();
    const dialog = root.querySelector("dialog.hotel-dialog");
    const shown = [dialog.open, dialog.innerHTML];
    dialog.querySelector("[data-close-dialog]")?.click();
    return [...shown, dialog.open];
  });
  root.querySelectorAll(".day-card-select")[4]?.click();
  snap.activeCards = [...root.querySelectorAll(".day-card")]
    .map((card) => `${card.className}|${card.querySelector("button")?.getAttribute("aria-current")}`)
    .join(";");
  map.closePopup();

  if (mode === "save") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snap));
    return {
      saved: location.href,
      days: snap.days.length, cities: snap.cities.length, airports: snap.airports.length,
      routes: snap.routes.length, hotels: snap.hotels.length, dataModules: Object.keys(snap.data).length
    };
  }

  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return "No baseline saved on this origin. Run with mode \"save\" first.";
  const baseline = JSON.parse(saved);
  // Markup ignores whitespace between tags; trip data is compared exactly.
  const exact = (value) => JSON.stringify(value) ?? "undefined";
  const loose = (value) => exact(value)
    .replace(/(\\n|\s)+/g, " ").replace(/> </g, "><").replace(/ </g, "<").replace(/> /g, ">");
  const diffs = [];
  const compare = (where, before, after, normalize = loose) => {
    const a = normalize(before);
    const b = normalize(after);
    if (a === b) return;
    let index = 0;
    while (a[index] === b[index]) index++;
    const around = (text) => text?.slice(Math.max(0, index - 80), index + 120);
    diffs.push({ where, before: around(a), after: around(b) });
  };
  for (const key of new Set([...Object.keys(baseline), ...Object.keys(snap)])) {
    const before = baseline[key];
    const after = snap[key];
    if (Array.isArray(before) && Array.isArray(after) && before.length === after.length) {
      before.forEach((item, index) => compare(`${key}[${Array.isArray(item) ? item[0] : index}]`, item, after[index]));
    } else if (key === "data" && before && after) {
      for (const path of new Set([...Object.keys(before), ...Object.keys(after)])) {
        compare(`data ${path}`, before[path], after[path], exact);
      }
    } else {
      compare(key, before, after);
    }
  }
  return { checks: Object.keys(baseline).length, differences: diffs.length, first: diffs.slice(0, 10) };
})(REFACTOR_MODE);
