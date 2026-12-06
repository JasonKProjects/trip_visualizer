"""Block commits that would publish personal trip data.

    python tools/check_privacy.py --staged    # files staged for commit (pre-commit hook)
    python tools/check_privacy.py --all       # every file git would publish

Fails (exit 1) when:
  - a file sits in trips/ outside trips/example/ (keep your trips elsewhere);
  - a file contains a term from your private deny list (case-insensitive);
  - a file contains an email address that isn't an example/noreply address.

The deny list is a plain text file with one term per line (# starts a
comment): names, hotels, flight numbers, dates, cities from your own trips.
Keep it OUTSIDE this repository and point the check at it with any of:
  --denylist PATH
  the TRIP_PRIVACY_DENYLIST environment variable
  git config privacy.denylist PATH     (local repo config, never committed)
"""
import argparse
import os
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
ALLOWED_TRIP = "trips/example/"
# Domain must start with a letter, so package versions like "leaflet@1.9.4" don't match.
EMAIL = re.compile(r"[\w.+-]+@[A-Za-z][\w-]*(?:\.[\w-]+)*\.[A-Za-z]{2,}\b")
SAFE_EMAIL = re.compile(r"@(example\.(com|org|net)|users\.noreply\.github\.com|anthropic\.com)$|^noreply@", re.I)
SKIP_SUFFIXES = {".png", ".jpg", ".jpeg", ".gif", ".ico", ".woff", ".woff2"}


def git(*args):
    result = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, encoding="utf-8")
    if result.returncode != 0:
        sys.exit(f"git {' '.join(args)} failed: {result.stderr.strip()}")
    return [line for line in result.stdout.splitlines() if line]


def files_to_check(staged):
    if staged:
        return git("diff", "--cached", "--name-only", "--diff-filter=ACMR")
    return sorted(set(git("ls-files") + git("ls-files", "--others", "--exclude-standard")))


def denylist_path(cli_value):
    if cli_value:
        return cli_value
    if os.environ.get("TRIP_PRIVACY_DENYLIST"):
        return os.environ["TRIP_PRIVACY_DENYLIST"]
    configured = subprocess.run(["git", "config", "--get", "privacy.denylist"], cwd=ROOT, capture_output=True, text=True)
    return configured.stdout.strip() or None


def load_terms(path):
    if not path:
        return []
    terms = []
    for line in pathlib.Path(path).read_text(encoding="utf-8").splitlines():
        term = line.split("#", 1)[0].strip()
        if term:
            terms.append(term)
    return terms


def read_text(relative, staged):
    if pathlib.Path(relative).suffix.lower() in SKIP_SUFFIXES:
        return ""
    if staged:
        result = subprocess.run(["git", "show", f":{relative}"], cwd=ROOT, capture_output=True)
        data = result.stdout
    else:
        data = (ROOT / relative).read_bytes()
    return data.decode("utf-8", errors="replace")


def problems_in(relative, text, terms):
    found = []
    if relative.startswith("trips/") and not relative.startswith(ALLOWED_TRIP):
        found.append("trip data outside trips/example/ (keep your trips outside this repository)")
    lowered = text.lower()
    for term in terms:
        index = lowered.find(term.lower())
        if index >= 0:
            line = text.count("\n", 0, index) + 1
            found.append(f"line {line}: contains a deny-list term")
    for match in EMAIL.finditer(text):
        if not SAFE_EMAIL.search(match.group(0)):
            line = text.count("\n", 0, match.start()) + 1
            found.append(f"line {line}: contains an email address")
    return found


def main():
    parser = argparse.ArgumentParser(description="Block commits that would publish personal trip data.")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--staged", action="store_true", help="check files staged for commit (default)")
    mode.add_argument("--all", action="store_true", help="check every file git would publish")
    parser.add_argument("--denylist", help="file of private terms, one per line, kept outside the repo")
    args = parser.parse_args()
    staged = not args.all

    path = denylist_path(args.denylist)
    terms = load_terms(path)
    if not terms:
        print("Warning: no private deny list configured, so only trip folders and emails are checked.\n"
              "  Set one with: git config privacy.denylist <path outside this repo>", file=sys.stderr)

    failures = 0
    for relative in files_to_check(staged):
        for problem in problems_in(relative, read_text(relative, staged), terms):
            print(f"BLOCKED {relative}: {problem}")
            failures += 1
    if failures:
        print(f"\n{failures} problem(s). Nothing personal may be committed; fix these first.")
        sys.exit(1)
    print(f"Privacy check passed ({'staged files' if staged else 'all publishable files'}, {len(terms)} deny-list terms).")


if __name__ == "__main__":
    main()
