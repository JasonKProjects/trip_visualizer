---
name: refactor-check
description: Prove a refactor of Trip Visualizer changed nothing the user sees. Use before and after restructuring, renaming, splitting, or reformatting source, trip data, or CSS files, or when the user asks for a refactor comparison check. Takes a browser snapshot of every card, popup, marker, route, legend toggle, hotel dialog and trip data value, plus a CSS rule comparison, then diffs after the change. Not for intended behavior changes (check those by looking at the new behavior).
---

# Refactor check

Goal: show that a refactor produced the same page as before, with proof.

- `tools/refactor-snapshot.js`: browser snapshot and diff. Modes `refresh`,
  `save`, `compare`, `clear`.
- `tools/compare_css_rules.py`: checks every CSS rule still exists after
  splitting or reformatting stylesheets.

The snapshot runs in the page. `tools/serve.py` serves the repository, so the
page can load the tool straight from disk; run this in the browser's
JavaScript tool (or DevTools console), changing `MODE`:

```js
const MODE = "save"; // refresh | save | compare | clear
const src = await (await fetch("/tools/refactor-snapshot.js", { cache: "no-cache" })).text();
const body = src.replace(/var REFACTOR_MODE = "\w+";/, `var REFACTOR_MODE = "${MODE}";`)
  .replace("await (async function refactorSnapshot", "return await (async function refactorSnapshot");
await new (Object.getPrototypeOf(async function () {}).constructor)(body)();
```

Run one mode per call, and reload the page between `save` and `compare` (the
snapshot clicks cards and opens dialogs, which leaves state behind).

## 1. Before changing anything

1. Pick the trip(s) to check (the example trip at minimum). Serve each with
   `python tools/serve.py <port> --trip <folder>`. Use a URL with
   `?today=YYYY-MM-DD` inside the trip so the Today card is covered, and use
   the same URL, port and window size for save and compare.
2. Run mode `refresh` (re-downloads every file and reloads), then mode `save`.
   Note the counts it returns.
3. If CSS may change:
   `python tools/compare_css_rules.py --flatten src/styles.css > <scratch>/before.css`
4. Back up any file you will rewrite wholesale.

## 2. Make the change

Keep the refactor separate from feature work.

## 3. After the change

1. Mode `refresh`, then mode `compare`. Expect `differences: 0`.
   - Markup ignores whitespace between tags; trip data must match exactly.
   - Live boxes (exchange rates, weather rows) are masked.
   - The starting map view and layer counts depend on the window size and on
     the tab being visible: if only those differ, re-measure old and new code
     in the same foreground tab before calling it a regression.
2. `python tools/compare_css_rules.py <scratch>/before.css src/styles.css`
   should print "CSS rules match".
3. The browser console should have no errors.
4. Mode `clear`.

## 4. Report

Say what was compared (the counts from `save`), the result of each part, and
what the check doesn't cover: visual layout and computed styles, the phone
layout, live weather and rates, the PDF builder, keyboard focus and dialog
closing. Show every difference and say whether it was intended.
