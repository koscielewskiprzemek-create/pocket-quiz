"""Tests for tools/deck.py. Run: python -m unittest discover tests -v
The decks here are made-up TEST data (not real cards): they only exist inside the test."""
import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DECK_PY = os.path.join(ROOT, "tools", "deck.py")
spec = importlib.util.spec_from_file_location("deck", DECK_PY)
deck = importlib.util.module_from_spec(spec)
spec.loader.exec_module(deck)


def card(cid, front="f", back="b", source="s", type_="gap"):
    return {"id": cid, "front": front, "back": back, "source": source, "type": type_}


def make_deck(name, cards):
    return {"deck": name, "title": name, "owner": "test", "lang": "en", "cards": cards}


class DeckToolsTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        os.makedirs(os.path.join(self.tmp, "decks"))

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def write(self, name, data):
        path = os.path.join(self.tmp, "decks", name + ".json")
        with open(path, "w", encoding="utf-8") as f:
            f.write(data if isinstance(data, str) else json.dumps(data))
        return path

    def assertFails(self, paths, text):
        with self.assertRaises(deck.DeckError):
            deck.validate(paths, quiet=True)
        # and the message says why
        seen = {}
        msgs = []
        for p in paths:
            try:
                msgs += deck.check_deck(p, deck.load_json(p), seen)[0]
            except deck.DeckError as e:
                msgs.append(str(e))
        self.assertTrue(any(text in m for m in msgs), msgs)

    # ----- validate
    def test_good_deck_passes(self):
        p = self.write("en-t", make_deck("en-t", [card("en-t-001"), card("en-t-002", front="g")]))
        self.assertEqual(len(deck.validate([p], quiet=True)), 1)

    def test_empty_source_fails(self):
        p = self.write("en-t", make_deck("en-t", [card("en-t-001", source="  ")]))
        self.assertFails([p], "'source' is empty")

    def test_missing_field_fails(self):
        c = card("en-t-001"); del c["back"]
        p = self.write("en-t", make_deck("en-t", [c]))
        self.assertFails([p], "missing field 'back'")

    def test_duplicate_id_across_decks_fails(self):
        a = self.write("en-a", make_deck("en-a", [card("same-001")]))
        b = self.write("en-b", make_deck("en-b", [card("same-001", front="x")]))
        self.assertFails([a, b], "used twice")

    def test_bad_type_fails(self):
        p = self.write("en-t", make_deck("en-t", [card("en-t-001", type_="quiz")]))
        self.assertFails([p], "is not one of")

    def test_broken_json_fails(self):
        p = self.write("en-t", '{"deck": "en-t", "cards": [ { "id": "x", } ]')
        self.assertFails([p], "not valid JSON")

    def test_deck_name_must_match_file(self):
        p = self.write("en-t", make_deck("en-other", [card("en-other-001")]))
        self.assertFails([p], "file name says")

    def test_email_is_rejected(self):
        p = self.write("en-t", make_deck("en-t", [card("en-t-001", source="write to someone@example.com")]))
        self.assertFails([p], "e-mail")

    def test_cli_exit_code_is_1_for_broken_deck(self):
        p = self.write("en-t", make_deck("en-t", [card("en-t-001", source="")]))
        r = subprocess.run([sys.executable, DECK_PY, "validate", p], capture_output=True, text=True)
        self.assertEqual(r.returncode, 1, r.stdout)
        self.assertIn("FAILED", r.stdout)

    # ----- merge
    def test_merge_finds_duplicates_and_conflicts(self):
        a = self.write("en-a", make_deck("en-a", [card("en-a-001", "to deploy", "x"), card("en-a-002", "bug", "y")]))
        b = self.write("en-b", make_deck("en-b", [card("en-b-001", "To  Deploy", "X"),   # duplicate
                                                   card("en-b-002", "bug", "z")]))        # conflict
        out = os.path.join(self.tmp, "decks", "studio-dictionary.json")
        result, dups, conflicts = deck.merge([a, b], out, os.path.join(self.tmp, "report.txt"))
        self.assertEqual([c["id"] for c in result["cards"]], ["en-a-001", "en-a-002", "en-b-002"])
        self.assertEqual(len(dups), 1)
        self.assertEqual(len(conflicts), 1)
        self.assertEqual(len(deck.validate([out], quiet=True)[0]["cards"]), 3)

    # ----- build
    def copy_app(self):
        for f in ("index.html", "core.js", "style.css"):
            shutil.copy(os.path.join(ROOT, f), self.tmp)
        shutil.copytree(os.path.join(ROOT, "features"), os.path.join(self.tmp, "features"))

    def test_build_makes_one_file(self):
        self.copy_app()
        self.write("hungarian", make_deck("hungarian", [card("hungarian-001", "</script>", type_="survival")]))
        out = deck.build(self.tmp, os.path.join(self.tmp, "pocket-quiz.html"))
        with open(out, encoding="utf-8") as f:
            html = f.read()
        self.assertIn("window.POCKET_QUIZ_DECKS", html)
        self.assertNotIn('src="', html.split("<script")[0])   # no external files before the scripts
        self.assertNotIn('href="style.css"', html)
        self.assertNotIn("</script>\"", html)                  # the card text did not close the tag

    def test_build_fails_with_broken_deck(self):
        self.copy_app()
        self.write("hungarian", make_deck("hungarian", [card("hungarian-001", back="")]))
        with self.assertRaises(deck.DeckError):
            deck.build(self.tmp, os.path.join(self.tmp, "pocket-quiz.html"))


if __name__ == "__main__":
    unittest.main()
