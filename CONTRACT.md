# Pocket Quiz – Contract (DRAFT)

> Draft from the task sheet's proposal. The team reads it together (12:00–12:15),
> changes it to fit the final table in IDEAS.md, and then commits it.

## 1. Deck format – `decks/<deck-id>.json`

```json
{
  "deck": "en-python", "title": "Python & error messages", "owner": "A2", "lang": "en",
  "cards": [
    { "id": "en-python-001",
      "front": "This function is ___ and will be removed. (= old, don't use it any more)",
      "back": "deprecated",
      "source": "deprecated | This function is deprecated and will be removed. | Python warning",
      "type": "gap" }
  ]
}
```

- `id`: unique in the whole app: `<deck-id>-<3 digits>` (e.g. `en-python-001`, `hungarian-001`).
- `front`, `back`, `source`: never empty. `source` = the exact line from your word list.
- `type`: one of `gap`, `meaning`, `phrase`, `phrasal`, `survival`.
- JSON only: no text before or after it, UTF-8.
- No personal data (names, e-mail addresses) in any field.

## 2. Files – who owns what

| File | Owner |
|---|---|
| `index.html`, `core.js` | together |
| `style.css` | B2 – design |
| `features/pet.js` | A1 – study pet |
| `features/qr.js` | B1 – QR share |
| `tools/deck.py` | A2 – deck tools + build |
| `decks/hungarian.json` | together |
| `decks/en-web.json` | A1 |
| `decks/en-python.json` | A2 |
| `decks/en-internet.json` | B1 |
| `decks/en-work.json` | B2 |

You change **only your own files**. Need a change in another file? Write it under
"Change requests" below. It is decided in Phase 2.

## 3. Core API (in `core.js`)

```js
PocketQuiz.on("deckLoaded", (deck) => { ... });
PocketQuiz.on("answer", ({ card, knew }) => { ... }); // knew = true / false
PocketQuiz.getDeck();              // the current deck object
PocketQuiz.loadDeck(deckObject);   // show another deck (contract format)
PocketQuiz.storage("pet");         // { get(key), set(key, value) } – own space in localStorage
PocketQuiz.addButton("Share", onClick); // returns the button
```

- A feature is one file `features/<name>.js`, loaded after `core.js` in `index.html`.
- A feature uses **only** this API. It does not touch other elements of the page.
- An error inside a feature is caught by the core and written to the console.
- Test: `features/test-answer.js` listens to `answer`. It is for the contract check only and is not loaded in the app.
- A library for a feature lives inside the repo in `features/lib/` (offline), never from the internet.

**Build (for `tools/deck.py build`):** the one-file `pocket-quiz.html` puts all decks into
the page before `core.js`:
`<script>window.POCKET_QUIZ_DECKS = [ {deck}, {deck} ];</script>`.
Then the core does not use `fetch`, and no server is needed.

## 4. Design

Features use only CSS variables from `style.css` (e.g. `var(--color-main)`).
Variables: `--color-main`, `--color-bg`, `--color-card`, `--color-text`, `--color-muted`,
`--color-border`, `--color-good`, `--color-again`, `--color-warn`, `--color-on-main`, `--shadow`,
`--font-size`, `--font-size-title`, `--font-size-card`, `--font-size-answer`, `--tap-size`, `--radius`.
Buttons at least 44 px high. Light and dark mode both come from these variables.

## 5. Git

- `main` is protected. Nobody pushes to `main` before Phase 2.
- One branch per person: `a1`, `a2`, `b1`, `b2`.
- Merge only in Phase 2, in this order: design → deck tools → other features.
- A feature that breaks the core is turned off (its line in `index.html` removed), with the reason written below.

## Change requests

| Who | File | What and why | Decision (Phase 2) |
|---|---|---|---|
| | | | |

## Features turned off

| Feature | Reason |
|---|---|
| | |
