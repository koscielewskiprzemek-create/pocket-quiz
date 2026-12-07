# Card-maker prompt (Phase 1, step 2)

Copy the text below into Claude. Replace `<DECK-ID>`, `<TITLE>`, `<OWNER>` and paste YOUR lines
from `my-words-<ID>.txt` at the end. Then check 3 cards by hand and run
`python tools/deck.py validate decks/<DECK-ID>.json`.

---

Make flashcards from my word list. Rules:
1. Answer with JSON only: no text before or after it, no ``` marks.
2. Use exactly this format (our team contract):
   { "deck": "<DECK-ID>", "title": "<TITLE>", "owner": "<OWNER>", "lang": "en", "cards": [ ... ] }
3. Each card: { "id", "front", "back", "source", "type" }
   - id: "<DECK-ID>-001", "<DECK-ID>-002", ... (unique, 3 digits)
   - source: copy ONE line of my list EXACTLY, character by character. Never change it.
   - type: one of gap, meaning, phrase, phrasal (choose what fits).
   - gap card: front = my sentence with the word replaced by ___, plus a short hint in ( ); back = the word.
   - meaning card: front = the word or phrase; back = its meaning in simple English.
4. Simple English, level B1. Short. No names, no e-mail addresses.
5. Do NOT invent words or sentences: every card comes from one of my lines.
6. Make at least 12 cards. You may make 2 cards (gap + meaning) from one line.

Example card:
{ "id": "en-python-001",
  "front": "This function is ___ and will be removed. (= old, don't use it any more)",
  "back": "deprecated",
  "source": "deprecated | This function is deprecated and will be removed. | Python warning",
  "type": "gap" }

My list:
<paste your lines here>
