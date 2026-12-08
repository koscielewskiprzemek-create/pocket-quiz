# E-mail drafts (to [mentor e-mail]). You check, you fill in the (YOU WRITE) parts, you send.
# Claude never sends e-mails.

======================================================================
## Subject: TEAM 2026-12-07 IDEAS   (one e-mail from the team)

Hi Andris,

Here is our final table from the brainstorm. We kept the starting proposal from the task sheet.

| Intern | Deck | Feature |
|---|---|---|
| A1 | en-web – Web, HTML & JavaScript | Study pet (features/pet.js) |
| A2 | en-python – Python, files & error messages | Deck tools (tools/deck.py) |
| B1 | en-internet – Internet, servers & APIs | QR share (features/qr.js) |
| B2 | en-work – Workplace & customer communication | Design (style.css) |

Repo: (link – the repo is not on GitHub yet)
All ideas, votes and rejected ideas: IDEAS.md in the repo.

======================================================================
## Subject: A1 2026-12-07 PM

DONE:
- Team: Hungarian survival deck, 24 cards, each with the exact source line. The app works on a phone (pocket-quiz.html, offline).
- My deck: en-web, 14 cards (7 lines). The word list was collected by Claude from real messages on our laptop (terminal, errors, team e-mails); we chose to use it because we did not understand these lines. We did not write it by hand.
- My feature: Study pet (features/pet.js). It grows one stage after every 5 "I knew it" and is sad after 2 days without study. I know it works because I answered "I knew it" 5 times and the button said "Your pet grew", and 6 automatic tests pass (one uses a fake date for the sad pet).
DID MYSELF WITHOUT AI:
- (YOU WRITE – only what you really did yourself; the word list does NOT go here)
WHAT I LEARNED:
- (YOU WRITE: one sentence about the contract or the brainstorm)

======================================================================
## Subject: A2 2026-12-07 PM

DONE:
- Team: Hungarian survival deck, 24 cards, each with the exact source line. The app works on a phone (pocket-quiz.html, offline).
- My deck: en-python, 18 cards (9 lines). The word list was collected by Claude from real messages on our laptop (terminal, errors, team e-mails); we chose to use it because we did not understand these lines. We did not write it by hand.
- My feature: Deck tools (tools/deck.py): validate, merge, build. I know it works because "python -m unittest discover tests" runs 12 tests OK, a deck with an empty source makes validate FAIL, and build made pocket-quiz.html that works on the phone.
DID MYSELF WITHOUT AI:
- (YOU WRITE – only what you really did yourself; the word list does NOT go here)
WHAT I LEARNED:
- (YOU WRITE: one sentence about the contract or the brainstorm)

======================================================================
## Subject: B1 2026-12-07 PM

DONE:
- Team: Hungarian survival deck, 24 cards, each with the exact source line. The app works on a phone (pocket-quiz.html, offline).
- My deck: en-internet, 18 cards (9 lines). The word list was collected by Claude from real messages on our laptop (terminal, errors, team e-mails); we chose to use it because we did not understand these lines. We did not write it by hand.
- My feature: QR share (features/qr.js). The "Share deck (QR)" button shows the current deck as a QR code; the QR library is inside the repo (offline). I know it works because the Hungarian deck (24 cards, 2637 of 2953 bytes) becomes a QR code, and a deck that is too big shows a clear message.
DID MYSELF WITHOUT AI:
- (YOU WRITE – only what you really did yourself; the word list does NOT go here)
WHAT I LEARNED:
- (YOU WRITE: one sentence about the contract or the brainstorm)

======================================================================
## Subject: B2 2026-12-07 PM

DONE:
- Team: Hungarian survival deck, 24 cards, each with the exact source line. The app works on a phone (pocket-quiz.html, offline).
- My deck: en-work, 24 cards (12 lines: 4 starter lines from the task sheet + 8 lines from the team e-mails). The word list was collected by Claude from real messages on our laptop (terminal, errors, team e-mails); we chose to use it because we did not understand these lines. We did not write it by hand.
- My feature: Design (style.css): CSS variables, light and dark mode, buttons at least 44 px, readable at 390 px. I know it works because (CHECK FIRST, then keep or change: switch the phone to dark mode – does the app follow? are the buttons easy to tap?).
DID MYSELF WITHOUT AI:
- (YOU WRITE – only what you really did yourself; the word list does NOT go here)
WHAT I LEARNED:
- (YOU WRITE: one sentence about the contract or the brainstorm)

======================================================================
## Subject: TEAM 2026-12-07 DEMO   (one e-mail from the team, by 16:30)

Hi Andris,

Attached: (screen recording, max 1 min, OR 3 screenshots from a phone: the Hungarian deck,
the studio dictionary, the study pet, the QR code. No faces, names or voices.)

A1 explains B1's feature (QR share):
(A1 WRITES, 3–4 sentences, WITHOUT AI)
— A1

B1 explains A1's feature (Study pet):
(B1 WRITES, WITHOUT AI)
— B1

A2 explains B2's feature (Design):
(A2 WRITES, WITHOUT AI)
— A2

B2 explains A2's feature (Deck tools):
(B2 WRITES, WITHOUT AI)
— B2

One brainstorm idea that the AI made better, and how:
- (YOU WRITE)

Repo: (link)
Features turned off: none – all four features are merged and work.
Studio dictionary: 74 cards from 4 decks (0 duplicates, 0 conflicts). Honest note: the word lists were collected by Claude from real messages on our laptop, not written by hand.

======================================================================
## Subject: TEAM 2026-12-07 DEMO – team is ill, short status   (send this one now)

Hi Andris,

Thank you for your feedback. Our whole team is ill now, so we cannot meet or talk.
We send what we have and we ask for more time for the missing parts.

DONE (works, tested on a phone):
- pocket-quiz.html: one file, offline. Hungarian deck (24 cards) + studio dictionary (74 cards from 4 decks), every card with a source line.
- All 4 features work, none turned off: study pet, deck tools, QR share, design.

TO YOUR QUESTIONS:
- QR: we have both. "Share deck (QR)" in the app (features/qr.js) holds the whole deck, as in the B1 task. The helper page for phones holds only the laptop address.
- Word lists: it was done the other way round. Claude collected lines from our laptop first, and we chose them. We did not write them by hand.

NOT DONE YET:
- Our own ideas in IDEAS.md (no AI), the explanations of someone else's feature, screenshots, the full status e-mails.
- Repo link: (link – or: "the repo is ready locally, we will send the link")

We will do the missing parts when we are better.

Team A1, A2, B1, B2
