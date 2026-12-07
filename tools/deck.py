#!/usr/bin/env python3
"""Pocket Quiz deck tools (owner: A2). Only the Python standard library.

  python tools/deck.py validate [deck.json ...]   check decks (default: decks/*.json)
  python tools/deck.py merge [deck.json ...]      en-* decks -> decks/studio-dictionary.json
                                                  + merge-report.txt (duplicates, conflicts)
  python tools/deck.py build                      everything -> ONE offline pocket-quiz.html

Exit code 0 = OK, 1 = errors found (so a broken deck makes the command fail).
"""
import argparse
import glob
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DECK_DIR = os.path.join(ROOT, "decks")
DICT_ID = "studio-dictionary"
DECK_FIELDS = ("deck", "title", "owner", "lang", "cards")
CARD_FIELDS = ("id", "front", "back", "source", "type")
TYPES = {"gap", "meaning", "phrase", "phrasal", "survival"}
EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+")


class DeckError(Exception):
    pass


# ---------------------------------------------------------------- validate
def load_json(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        raise DeckError(f"{path}: file not found")
    except json.JSONDecodeError as e:
        raise DeckError(f"{path}: not valid JSON (line {e.lineno}, column {e.colno}: {e.msg})")


def check_deck(path, data, seen_ids):
    """Return (errors, warnings) for one deck. seen_ids: id -> file, shared between decks."""
    errors, warnings = [], []
    name = os.path.basename(path)
    if not isinstance(data, dict):
        return [f"{name}: the file must be one JSON object {{ deck, title, owner, lang, cards }}"], []

    for field in DECK_FIELDS:
        if field not in data:
            errors.append(f"{name}: missing field '{field}'")
    for field in ("deck", "title", "owner", "lang"):
        if field in data and (not isinstance(data[field], str) or not data[field].strip()):
            errors.append(f"{name}: '{field}' must be a non-empty text")
    stem = os.path.splitext(name)[0]
    if isinstance(data.get("deck"), str) and data["deck"] != stem:
        errors.append(f"{name}: 'deck' is \"{data['deck']}\" but the file name says \"{stem}\"")

    cards = data.get("cards")
    if "cards" in data and not isinstance(cards, list):
        errors.append(f"{name}: 'cards' must be a list")
        cards = []
    if isinstance(cards, list) and not cards:
        warnings.append(f"{name}: the deck has no cards")

    for i, card in enumerate(cards or []):
        where = f"{name} card #{i + 1}"
        if not isinstance(card, dict):
            errors.append(f"{where}: a card must be an object")
            continue
        cid = card.get("id")
        if isinstance(cid, str) and cid.strip():
            where = f"{name} card {cid}"
        for field in CARD_FIELDS:
            value = card.get(field)
            if field not in card:
                errors.append(f"{where}: missing field '{field}'")
            elif not isinstance(value, str) or not value.strip():
                errors.append(f"{where}: '{field}' is empty")
        if isinstance(card.get("type"), str) and card["type"].strip() and card["type"] not in TYPES:
            errors.append(f"{where}: type '{card['type']}' is not one of {sorted(TYPES)}")
        extra = set(card) - set(CARD_FIELDS)
        if extra:
            warnings.append(f"{where}: extra field(s) {sorted(extra)} (not in the contract)")
        if isinstance(cid, str) and cid.strip():
            if cid in seen_ids:
                errors.append(f"{where}: id '{cid}' is used twice (also in {seen_ids[cid]})")
            else:
                seen_ids[cid] = name
            if isinstance(data.get("deck"), str) and not cid.startswith(data["deck"] + "-"):
                warnings.append(f"{where}: id should start with '{data['deck']}-'")
        for field in ("front", "back", "source"):
            if isinstance(card.get(field), str) and EMAIL.search(card[field]):
                errors.append(f"{where}: '{field}' looks like it has an e-mail address (no personal data!)")
    return errors, warnings


def validate(paths, quiet=False):
    """Validate decks together (ids must be unique across them). Returns the loaded decks."""
    errors, warnings, decks, seen = [], [], [], {}
    for path in paths:
        try:
            data = load_json(path)
        except DeckError as e:
            errors.append(str(e))
            continue
        e, w = check_deck(path, data, seen)
        errors += e
        warnings += w
        if not e:
            decks.append(data)
    if not quiet:
        for w in warnings:
            print("WARNING " + w)
        for e in errors:
            print("ERROR   " + e)
    if errors:
        raise DeckError(f"{len(errors)} error(s) in {len(paths)} deck(s)")
    if not quiet:
        total = sum(len(d["cards"]) for d in decks)
        print(f"OK: {len(decks)} deck(s), {total} card(s)")
    return decks


def default_decks(deck_dir=DECK_DIR):
    """All decks except the merged dictionary (its cards repeat the en-* ids)."""
    return sorted(p for p in glob.glob(os.path.join(deck_dir, "*.json"))
                  if os.path.basename(p) != DICT_ID + ".json")


# ---------------------------------------------------------------- merge
def norm(text):
    return " ".join(text.lower().split())


def merge(paths, out_path, report_path):
    decks = validate(paths)
    by_pair, by_front, by_back = {}, {}, {}
    cards, duplicates, conflicts, same_word = [], [], [], []

    for deck in decks:
        for card in deck["cards"]:
            front, back = norm(card["front"]), norm(card["back"])
            if (front, back) in by_pair:
                duplicates.append((card["id"], by_pair[(front, back)]["id"], card["front"]))
                continue  # the same card twice: keep the first one
            if front in by_front:
                other = by_front[front]
                conflicts.append((card["id"], other["id"], card["front"], other["back"], card["back"]))
            elif back in by_back:
                same_word.append((card["id"], by_back[back]["id"], card["back"]))
            by_pair[(front, back)] = card
            by_front.setdefault(front, card)
            by_back.setdefault(back, card)
            cards.append(card)

    result = {"deck": DICT_ID, "title": "Studio IT dictionary", "owner": "team", "lang": "en", "cards": cards}
    with open(out_path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
        f.write("\n")

    lines = [f"Merge report: {len(decks)} deck(s) -> {len(cards)} card(s) in {os.path.basename(out_path)}", ""]
    lines.append(f"DUPLICATES (same front and back, second one removed): {len(duplicates)}")
    lines += [f"  - {a} = {b}: \"{front}\"" for a, b, front in duplicates]
    lines.append("")
    lines.append(f"CONFLICTS (same front, different back: the team decides): {len(conflicts)}")
    lines += [f"  - {a} vs {b}: \"{front}\" -> \"{b1}\" or \"{b2}\"" for a, b, front, b1, b2 in conflicts]
    lines.append("")
    lines.append(f"SAME WORD in different cards (kept, just check): {len(same_word)}")
    lines += [f"  - {a} and {b}: \"{back}\"" for a, b, back in same_word]
    report = "\n".join(lines) + "\n"
    with open(report_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(report)
    print(report)
    return result, duplicates, conflicts


# ---------------------------------------------------------------- build
def read_text(path):
    try:
        with open(path, encoding="utf-8") as f:
            return f.read()
    except FileNotFoundError:
        raise DeckError(f"build: {os.path.relpath(path, ROOT)} not found")


def safe_inline(text):
    # "</script" inside inline code or JSON would end the <script> tag early.
    return re.sub(r"</(script)", r"<\\/\1", text, flags=re.IGNORECASE)


def build(root, out_path):
    deck_dir = os.path.join(root, "decks")
    dict_path = os.path.join(deck_dir, DICT_ID + ".json")
    others = default_decks(deck_dir)
    if os.path.exists(dict_path):
        # hungarian + other non-"en-" decks + the merged dictionary (instead of the single en-* decks)
        paths = [p for p in others if not os.path.basename(p).startswith("en-")] + [dict_path]
    else:
        paths = others
    if not paths:
        raise DeckError("build: no decks found in decks/")
    decks = validate(paths)

    html = read_text(os.path.join(root, "index.html"))

    def inline_css(m):
        return "<style>\n" + read_text(os.path.join(root, m.group(1))) + "\n</style>"

    def inline_js(m):
        src = m.group(1)
        code = safe_inline(read_text(os.path.join(root, src)))
        script = f"<script>/* {src} */\n{code}\n</script>"
        if src == "core.js":
            data = safe_inline(json.dumps(decks, ensure_ascii=False))
            script = f"<script>window.POCKET_QUIZ_DECKS = {data};</script>\n  " + script
        return script

    html, n_css = re.subn(r'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>', inline_css, html)
    html, n_js = re.subn(r'<script\s+src="([^"]+)"\s*>\s*</script>', inline_js, html)
    if "POCKET_QUIZ_DECKS" not in html:
        raise DeckError("build: index.html has no <script src=\"core.js\"></script>")
    markup = re.sub(r"<(script|style)\b[^>]*>.*?</\1>", "", html, flags=re.S | re.I)  # only the HTML itself
    if re.search(r'\s(src|href)="(?!#|data:)[^"]+"', markup):
        raise DeckError("build: the page still links to another file, so it would not work as one file")

    with open(out_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(html)
    total = sum(len(d["cards"]) for d in decks)
    print(f"Built {os.path.relpath(out_path, root)}: {len(decks)} deck(s), {total} card(s), "
          f"{n_css} stylesheet(s) and {n_js} script(s) inside, {len(html.encode('utf-8')) // 1024} KB")
    return out_path


# ---------------------------------------------------------------- CLI
def main(argv=None):
    p = argparse.ArgumentParser(description="Pocket Quiz deck tools")
    sub = p.add_subparsers(dest="cmd", required=True)
    v = sub.add_parser("validate", help="check decks")
    v.add_argument("files", nargs="*")
    m = sub.add_parser("merge", help="merge the en-* decks into the studio dictionary")
    m.add_argument("files", nargs="*")
    m.add_argument("-o", "--out", default=os.path.join(DECK_DIR, DICT_ID + ".json"))
    m.add_argument("--report", default=os.path.join(ROOT, "merge-report.txt"))
    b = sub.add_parser("build", help="build one offline pocket-quiz.html")
    b.add_argument("-o", "--out", default=os.path.join(ROOT, "pocket-quiz.html"))
    args = p.parse_args(argv)

    try:
        if args.cmd == "validate":
            validate(args.files or default_decks())
        elif args.cmd == "merge":
            files = args.files or sorted(glob.glob(os.path.join(DECK_DIR, "en-*.json")))
            if not files:
                raise DeckError("merge: no en-*.json decks in decks/")
            merge(files, args.out, args.report)
        elif args.cmd == "build":
            build(ROOT, args.out)
    except DeckError as e:
        print("FAILED: " + str(e))
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
