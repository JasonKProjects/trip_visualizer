# Validation

- **Serve, don't open the file.** The page loads JavaScript modules and JSON,
  so open it through `python tools/serve.py <port> --trip <folder>` rather
  than double-clicking `index.html`. The server sends `Cache-Control:
  no-cache`, so a normal reload picks up edited files.
- **Schedule edits:** parse the JSON, confirm it is an array of day objects,
  and check dates, places and entries. For calendar screenshots, also check
  weekday alignment and that every visible event was captured.
- **Know which schedule the page shows.** It always loads `schedule.json`. A
  draft in `schedule-temp.json` is for review and isn't shown until promoted.
- **UI changes:** check the rendered page and the browser console. Click a
  few day cards (including a travel day), map pins, route lines, the legend
  toggles and a hotel taxi card.
- **Refactors:** follow the `refactor-check` skill
  (`.claude/skills/refactor-check/SKILL.md`). `tools/refactor-snapshot.js`
  records what a trip renders before a change and diffs it after;
  `tools/compare_css_rules.py` checks that no CSS rule was lost.
- **Before every commit:** run `python tools/check_privacy.py --staged` (the
  pre-commit hook does this). It blocks trip folders other than
  `trips/example/` and any words from your private deny list.
- There is no package manifest or test suite. Use the smallest check that
  proves the change, and don't add tooling without a concrete need.
