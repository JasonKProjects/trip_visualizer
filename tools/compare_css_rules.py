"""Check that a stylesheet refactor kept every CSS rule.

    python tools/compare_css_rules.py <before.css> <after-entry.css>
    python tools/compare_css_rules.py --flatten <entry.css> > before.css

Use --flatten before a change to save one file with every imported partial.

`before.css` is a saved copy of the stylesheet(s) from before the change.
`after-entry.css` is the current entry stylesheet; its @import lines are
followed (relative to its folder) in order. Rules are compared as a set with
whitespace and comments ignored, so splitting files, reindenting, or putting
one property per line still passes. Moving a rule between files is allowed;
check the import order yourself if two rules target the same element.
"""
import collections
import pathlib
import re
import sys

IMPORT = re.compile(r'@import\s+url\(\s*["\']?([^"\')]+)["\']?\s*\)\s*;')


def read_with_imports(path):
    text = path.read_text(encoding="utf-8")
    parts = []
    for match in IMPORT.finditer(text):
        parts.append(read_with_imports(path.parent / match.group(1)))
    parts.append(IMPORT.sub("", text))
    return "\n".join(parts)


def rules(text):
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    text = re.sub(r"\s+", " ", text)
    found = re.findall(r"[^{}]+\{[^{}]*\}", text)
    return collections.Counter(re.sub(r"\s*([{};:,])\s*", r"\1", rule).strip() for rule in found)


def main():
    if len(sys.argv) == 3 and sys.argv[1] == "--flatten":
        sys.stdout.reconfigure(encoding="utf-8")
        print(read_with_imports(pathlib.Path(sys.argv[2])))
        return
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    before = rules(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
    after = rules(read_with_imports(pathlib.Path(sys.argv[2])))
    missing = before - after
    added = after - before
    print(f"rules before: {sum(before.values())}, after: {sum(after.values())}")
    for label, group in (("missing after", missing), ("new after", added)):
        for rule in group:
            print(f"  {label}: {rule[:160]}")
    if missing or added:
        sys.exit(1)
    print("CSS rules match.")


if __name__ == "__main__":
    main()
