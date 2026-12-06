"""Build a trip's downloadable itinerary PDF from its schedule.json.

Run after the trip's schedule.json changes:
    python tools/build_itinerary_pdf.py --trip path/to/trip-folder

The title, eyebrow and luggage line come from the trip's trip.json; the PDF
is written to the file named by trip.json "pdf.file" (default
itinerary.pdf) inside the trip folder.

Renders a print-styled HTML page and prints it to PDF with headless
Microsoft Edge (or Chrome). No Python packages are needed.
"""
import argparse
import datetime
import html
import json
import pathlib
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.parse

EXAMPLE_TRIP = pathlib.Path(__file__).resolve().parent.parent / "trips" / "example"

# Chrome first: it finishes writing before it exits. Edge hands printing to a
# background process, so the script waits for its file instead.
BROWSERS = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
]

esc = lambda value: html.escape(str(value or ""))


def day_label(iso):
    day = datetime.date.fromisoformat(iso)
    return f"{day:%a}, {day:%b} {day.day}"


def range_label(first, last):
    a, b = datetime.date.fromisoformat(first), datetime.date.fromisoformat(last)
    if a == b:
        return f"{a:%b} {a.day}"
    if a.month == b.month:
        return f"{a:%b} {a.day}–{b.day}"
    return f"{a:%b} {a.day} – {b:%b} {b.day}"


def plan_items(items):
    rows = []
    for item in items or []:
        title = item if isinstance(item, str) else item.get("title", "")
        details = "" if isinstance(item, str) else item.get("details", "")
        rows.append(f"<li><strong>{esc(title)}</strong>"
                    + (f" — {esc(details)}" if details else "") + "</li>")
    return f"<ul>{''.join(rows)}</ul>" if rows else ""


def day_links(links):
    """Clickable reference links; the site name stays readable on paper."""
    rows = []
    for link in links or []:
        url = link.get("url", "")
        parsed = urllib.parse.urlparse(url)
        if parsed.scheme not in ("http", "https"):
            continue
        site = parsed.netloc.removeprefix("www.")
        rows.append(f"<li><a href='{esc(url)}'>{esc(link.get('label') or site)} ↗</a>"
                    f" <span class='site'>{esc(site)}</span></li>")
    return f"<div class='links'><h4>Links</h4><ul>{''.join(rows)}</ul></div>" if rows else ""


def render_day(day):
    route = ""
    if day.get("start_city") and day.get("end_city") and day["start_city"] != day["end_city"]:
        route = f"<div class='route'>{esc(day['start_city'])} → {esc(day['end_city'])}</div>"
    parts = []
    if day.get("summary"):
        parts.append(f"<p class='summary'>{esc(day['summary'])}</p>")
    if day.get("day_trips"):
        parts.append(f"<div class='daytrip'><h4>Day trip</h4>{plan_items(day['day_trips'])}</div>")
    for slot in ("morning", "midday", "evening"):
        if day.get(slot):
            parts.append(f"<div class='slot'><h4>{slot.title()}</h4>{plan_items(day[slot])}</div>")
    if not any(day.get(slot) for slot in ("morning", "midday", "evening", "day_trips")):
        parts.append("<p class='empty'>Plans to be added</p>")
    parts.append(day_links(day.get("links")))
    if day.get("ai_suggestions"):
        parts.append("<div class='ai'><h4>Optional AI suggestions · not booked</h4>"
                     f"{plan_items(day['ai_suggestions'])}</div>")
    return (f"<article class='day'><div class='day-head'><span class='date'>{esc(day_label(day['date']))}</span>"
            f"<span class='city'>{esc(day.get('city'))}</span></div>{route}{''.join(parts)}</article>")


def render(days, settings):
    title = settings.get("title", "Itinerary")
    eyebrow = settings.get("eyebrow", "")
    luggage = settings.get("luggage", "")
    groups = []
    for day in days:
        if groups and groups[-1]["city"] == day.get("city"):
            groups[-1]["days"].append(day)
        else:
            groups.append({"city": day.get("city"), "days": [day]})

    overview = "".join(
        f"<tr><td>{esc(range_label(g['days'][0]['date'], g['days'][-1]['date']))}</td>"
        f"<td>{esc(g['city'])}</td><td>{len(g['days'])}</td></tr>" for g in groups)
    sections = "".join(
        f"<section class='city-group'><h2>{esc(g['city'])}"
        f"<small>{esc(range_label(g['days'][0]['date'], g['days'][-1]['date']))}</small></h2>"
        + "".join(render_day(d) for d in g["days"]) + "</section>" for g in groups)

    first, last = days[0]["date"], days[-1]["date"]
    a, b = datetime.date.fromisoformat(first), datetime.date.fromisoformat(last)
    trip_dates = f"{a:%b} {a.day} – {b:%b} {b.day}, {b.year}"
    generated = datetime.date.today()

    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>{esc(title)} · Itinerary</title><style>
@page {{ size: Letter; margin: 0.6in 0.6in 0.7in; }}
* {{ box-sizing: border-box; }}
body {{ margin: 0; color: #253530; font: 10pt/1.45 "Segoe UI", Arial, sans-serif; }}
.eyebrow {{ margin: 0 0 4pt; color: #d6755c; font-size: 8pt; font-weight: 700; letter-spacing: .18em; text-transform: uppercase; }}
h1 {{ margin: 0; font: 600 26pt/1.1 Georgia, serif; }}
.meta {{ margin: 8pt 0 0; color: #53645d; font-size: 9.5pt; }}
.meta span + span::before {{ content: " · "; color: #a4a99f; }}
.overview {{ width: 100%; margin: 14pt 0 6pt; border-collapse: collapse; font-size: 9pt; }}
.overview th {{ padding: 4pt 6pt; border-bottom: 1.5pt solid #5146a2; color: #5146a2; text-align: left; font-size: 7.5pt; letter-spacing: .12em; text-transform: uppercase; }}
.overview td {{ padding: 3.5pt 6pt; border-bottom: .5pt solid #e4e0d6; }}
.overview td:last-child, .overview th:last-child {{ text-align: right; }}
h2 {{ margin: 16pt 0 6pt; padding-bottom: 3pt; border-bottom: 1.5pt solid #5146a2; color: #5146a2; font: 600 15pt/1.2 Georgia, serif; break-after: avoid; }}
h2 small {{ margin-left: 8pt; color: #78827b; font: 600 9pt "Segoe UI", Arial, sans-serif; }}
.day {{ margin: 0 0 7pt; padding: 8pt 10pt; border: .75pt solid #e4e0d6; border-radius: 6pt; background: #fffefa; break-inside: avoid; }}
.day-head {{ display: flex; justify-content: space-between; }}
.date {{ font-weight: 700; font-size: 10.5pt; }}
.city {{ color: #78827b; font-size: 9pt; }}
.route {{ color: #5146a2; font-size: 9pt; font-weight: 600; }}
.summary {{ margin: 4pt 0 0; color: #53645d; }}
.empty {{ margin: 4pt 0 0; color: #959b92; font-style: italic; }}
h4 {{ margin: 6pt 0 1pt; color: #8a928a; font-size: 7.5pt; letter-spacing: .1em; text-transform: uppercase; }}
ul {{ margin: 0; padding-left: 14pt; }}
li {{ margin: 1pt 0; }}
li strong {{ color: #253530; }}
.daytrip h4 {{ color: #6386a1; }}
.links ul {{ padding-left: 0; list-style: none; }}
.links a {{ color: #4f766b; font-weight: 600; }}
.links .site {{ color: #959b92; font-size: 8pt; }}
.ai {{ margin-top: 6pt; padding: 4pt 8pt 5pt; border-radius: 5pt; background: #f1eff8; color: #4f4a6b; font-size: 9pt; }}
.ai h4 {{ margin-top: 0; color: #5146a2; }}
footer {{ margin-top: 14pt; color: #959b92; font-size: 8pt; }}
</style></head><body>
<p class="eyebrow">{esc(eyebrow)}</p><h1>{esc(title)}</h1>
<p class="meta"><span>{esc(trip_dates)}</span><span>{len(days)} itinerary days</span>{f"<span>{esc(luggage)}</span>" if luggage else ""}</p>
<table class="overview"><thead><tr><th>Dates</th><th>Where</th><th>Days</th></tr></thead><tbody>{overview}</tbody></table>
{sections}
<footer>Generated {generated:%b} {generated.day}, {generated.year} from schedule.json. AI suggestions are optional ideas, not bookings.</footer>
</body></html>"""


def main():
    parser = argparse.ArgumentParser(description="Build a trip's itinerary PDF from its schedule.json.")
    parser.add_argument("--trip", default=str(EXAMPLE_TRIP), help="trip folder with trip.json and schedule.json")
    trip_dir = pathlib.Path(parser.parse_args().trip).resolve()
    settings = json.loads((trip_dir / "trip.json").read_text(encoding="utf-8"))
    days = json.loads((trip_dir / "schedule.json").read_text(encoding="utf-8"))
    output = trip_dir / ((settings.get("pdf") or {}).get("file") or "itinerary.pdf")
    browser = next((path for path in BROWSERS if pathlib.Path(path).exists()), None)
    if not browser:
        sys.exit("Microsoft Edge or Google Chrome is needed to print the PDF.")

    work = pathlib.Path(tempfile.mkdtemp(prefix="itinerary-pdf-"))
    try:
        page = work / "itinerary.html"
        draft = work / "itinerary.pdf"
        page.write_text(render(days, settings), encoding="utf-8")
        subprocess.run([
            browser, "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
            "--no-first-run", f"--user-data-dir={work / 'profile'}",
            f"--print-to-pdf={draft}", page.as_uri(),
        ], check=True, capture_output=True, timeout=120)

        # Wait until the PDF exists and its size stops changing.
        last_size, deadline = -1, time.monotonic() + 60
        while time.monotonic() < deadline:
            size = draft.stat().st_size if draft.exists() else 0
            if size and size == last_size:
                break
            last_size = size
            time.sleep(1)
        if not draft.exists() or draft.stat().st_size == 0:
            sys.exit("The browser did not produce the PDF; itinerary.pdf was left unchanged.")
        shutil.copyfile(draft, output)
    finally:
        shutil.rmtree(work, ignore_errors=True)

    print(f"Wrote {output} ({output.stat().st_size // 1024} KB, {len(days)} days)")


if __name__ == "__main__":
    main()
