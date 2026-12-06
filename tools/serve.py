"""Serve Trip Visualizer with one trip folder, without stale browser caches.

    python tools/serve.py                      # the example trip, port 8000
    python tools/serve.py 8080 --trip ../my-trips/lisbon

The app (index.html, src/) is served from the repository root, and the trip
folder is served at /trip/. Trip folders hold trip.json, schedule.json and
the other files described in docs/trip-format.md; keep your own trips
outside this repository so they are never committed.

Every response asks the browser to check for a newer file on each load, so
edited schedules, scripts and styles show up on a normal reload; unchanged
files still come back as a quick "304 Not Modified".
"""
import argparse
import functools
import http.server
import pathlib

APP_ROOT = pathlib.Path(__file__).resolve().parent.parent
EXAMPLE_TRIP = APP_ROOT / "trips" / "example"
TRIP_PREFIX = "/trip"


class TripHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, trip_dir, **kwargs):
        self.trip_dir = str(trip_dir)
        super().__init__(*args, **kwargs)

    def translate_path(self, path):
        # /trip/... comes from the trip folder; everything else from the app.
        # The parent class drops ".." segments, so neither can be escaped.
        route = path.split("?", 1)[0].split("#", 1)[0]
        if route == TRIP_PREFIX or route.startswith(TRIP_PREFIX + "/"):
            app_dir, self.directory = self.directory, self.trip_dir
            try:
                return super().translate_path(path[len(TRIP_PREFIX):] or "/")
            finally:
                self.directory = app_dir
        return super().translate_path(path)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def main():
    parser = argparse.ArgumentParser(description="Serve Trip Visualizer with one trip folder.")
    parser.add_argument("port", type=int, nargs="?", default=8000)
    parser.add_argument("--bind", default="127.0.0.1")
    parser.add_argument("--trip", default=str(EXAMPLE_TRIP), help="trip folder with trip.json and schedule.json")
    args = parser.parse_args()

    trip_dir = pathlib.Path(args.trip).resolve()
    if not (trip_dir / "trip.json").is_file():
        parser.error(f"{trip_dir} has no trip.json (see docs/trip-format.md)")

    handler = functools.partial(TripHandler, directory=str(APP_ROOT), trip_dir=trip_dir)
    with http.server.ThreadingHTTPServer((args.bind, args.port), handler) as server:
        print(f"Serving {trip_dir.name} at http://{args.bind}:{args.port}/ (no-cache)", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()
