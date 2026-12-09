# Pocket Quiz

An offline flashcard app for IT English (and Hungarian survival phrases), for the phone.
No server, no login, no libraries from the internet, no personal data.

## Run it

```
python -m http.server 8000
```

- Laptop: open http://localhost:8000
- Phone (same Wi-Fi): open `http://<laptop IP>:8000` (find the IP with `ipconfig`)

Do not double-click `index.html`: the browser blocks reading `decks/*.json` from a file.

## How to use

Read the front, think of the answer, tap the card. Then press **I knew it** or **Not yet**.
"Not yet" cards come back at the end of the round. Your progress is saved on this device.
Laptop keys: Space = show answer, 1 = I knew it, 2 = Not yet.

## Files

See [CONTRACT.md](CONTRACT.md) for the deck format, the file owners and the core API.

## One file for the phone (no server)

```
python tools/deck.py validate     # check all decks
python tools/deck.py merge        # decks/en-*.json -> decks/studio-dictionary.json + merge-report.txt
python tools/deck.py build        # everything -> pocket-quiz.html (works offline, as one file)
python -m unittest discover tests # tests for the deck tools (a broken deck must fail)
```

Send `pocket-quiz.html` to the phone and open it in the browser.

## Features

**Study pet** (`features/pet.js`, A1)
- What: a pet (🥚 → 🐣 → 🐥 → 🐤 → 🐔) grows one stage after every 5 "I knew it". It is sad after 2 days without study.
- Test: answer "I knew it" 5 times → the button says "Your pet grew". Sad pet: open `http://localhost:8000/?petDate=<a date 2+ days after your last study>`.

**Deck tools** (`tools/deck.py`, A2)
- What: `validate` (all fields, unique id, non-empty source, no e-mail addresses), `merge` (studio dictionary + list of duplicates and conflicts), `build` (one offline `pocket-quiz.html`).
- Test: `python -m unittest discover tests` → 12 tests OK. Delete one `source` in a deck → `validate` says FAILED (exit code 1).

**QR share** (`features/qr.js`, B1, library: `features/lib/qrcode.js`, MIT)
- What: "Share deck (QR)" shows the current deck as a QR code; if the deck is too big for one code, it says so with the numbers.
- Test: open the Hungarian deck → Share → a QR code (24 cards, 2637 of 2953 bytes). The studio dictionary (40+ cards) is too big → clear message.
- Import (the other side): "Import deck (QR)" → "Scan with camera" (Chrome on Android) reads the code from another phone and opens the deck. Other browsers: scan the code with the camera app, copy the text (it starts with `PQ1:`) and paste it.

> **Two different QR codes – don't mix them up:**
> - **In the app, "Share deck (QR)"** (`features/qr.js`): the QR code holds **the deck itself** (all cards). This is the B1 feature from the task sheet.
> - **On the helper page for phones** (not in this repo): the QR code holds only **a web address** of the laptop (`http://<laptop IP>:8000/`).

**Design** (`style.css`, B2)
- What: all colours and font sizes as CSS variables, light and dark mode (follows the phone), buttons at least 44 px, readable at 390 px.
- Test: switch the phone (or the computer) to dark mode → the app follows. DevTools → phone view 390 px → nothing is cut off.
