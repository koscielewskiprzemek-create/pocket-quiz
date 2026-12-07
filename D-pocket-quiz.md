# D – Pocket Quiz: a team app for IT English (11:00–15:00, all four of you)

Today you build **one app together**, but most of the work is done **alone**. This is how real software teams work:
1. build a small first version together (the **Hungarian survival quiz**);
2. decide what to build next (**brainstorm**);
3. agree on the rules (**contract**);
4. everyone builds their own part;
5. put the parts together.

If the rules were clear, the parts fit.

**The product:** a flashcard app for the phone (offline, no server, no login) with two decks: a short **Hungarian survival** deck (made together) and a **studio IT English dictionary** (each of you makes one part, then you merge them).

The decks and features in this sheet are a **starting proposal**. In the brainstorm you can keep, improve or replace them.

Same rules as always: no personal data, no passwords. You must be able to explain your own part **and one part of someone else**.

## Why flashcards work
- **Active recall:** you try to remember the answer *before* you see it.
- **Repetition of what you don't know:** cards you don't know come back; cards you know go away.
- **Words in context:** a word learned with the real sentence where you met it is easier to remember and to use.

---

## The day at a glance

| Time | Phase | How you work |
|---|---|---|
| 11:00–11:40 | **Phase 0:** the Hungarian survival quiz | All four, one screen |
| 11:40–12:00 | **Brainstorm:** which decks and features next? | Alone → own Claude → all four |
| 12:00–12:15 | **Contract:** rules for working alone | All four, one screen |
| 12:15–14:30 | **Phase 1 – Alone:** your deck (25 min) + your feature (45 min) + **lunch (30–60 min)** + short status e-mail (5 min) | Alone, own Claude, own branch |
| 14:30–14:50 | **Phase 2:** merge, test on 4 phones, start the demo e-mail | All four |
| 14:50–15:00 | Full status e-mail | Each person |
| by **16:30** | **TEAM DEMO e-mail** sent (deadline) | All four, one e-mail |

**Lunch:** 30–60 minutes, **you choose when**, during Phase 1. Send the short status e-mail when you go to lunch. With a 60-minute lunch the plan fits exactly. With a 30-minute lunch you have 30 minutes extra: first finish your own part, then do an "if you have time" step. **14:30 is fixed**: everyone is back and ready to merge.

---

## Phase 0 – Together: the Hungarian survival quiz (40 min)

One computer. Every 10 minutes a different person types (the "driver"). The others think, check and ask (the "navigators").

> **Why this way?**
> - **Why one computer and a driver?** This is called *mob programming*. Four people see the same code, so everyone understands the core: tomorrow anyone can fix it. The other option is that one person builds the core alone and the others wait. That is faster, but then only one person understands the most important part of the app.
> - **Why start with a small, finished app?** You learn more from one thing that really works than from a big plan. After 40 minutes you can test it on a phone and see what is missing.
> - **Why the Hungarian deck first?** It is short, the list is ready, and you all need it now. So all your attention goes to *how* we build, not to *what* we write.

**1. Card format (3 min).** Agree on this:
```json
{ "front": "Thank you", "back": "Köszönöm (KUH-suh-nuhm)",
  "source": "Thank you | Köszönöm | KUH-suh-nuhm", "type": "survival" }
```
`source` = the exact line from the list. **The AI makes the card, it never invents the content.**

> **Why a `source` field?** The AI sometimes writes things that look right but are wrong. With `source` anyone can check every card in 5 seconds: is this line really in the list? It is the same rule as in our real projects: no fact without proof.
> **Why JSON?** It is plain text, so people and programs can both read it, and every programming language understands it. The other option, a table (CSV), breaks easily when a text has a comma in it.

**2. The Hungarian deck (10 min).** Split the list into 4 parts (6 lines each). Each person makes their 6 cards **with their own card-maker prompt** in the Claude app (front = English, back = Hungarian + pronunciation). Then merge the four parts **by hand** into `decks/hungarian.json`. Write down what was difficult (different styles? missing fields? extra text around the JSON?): you need these notes for the contract.

```
Hi / Bye (informal) | Szia | SEE-ya
Good day (polite) | Jó napot! | yoh NAH-pot
Good morning | Jó reggelt! | yoh REG-gelt
Goodbye (polite) | Viszontlátásra! | VEE-sont-lah-tahsh-ra
Thank you | Köszönöm | KUH-suh-nuhm
Please (when asking) | Kérem | KAY-rem
Here you are / Pardon? | Tessék | TESH-shayk
Yes / No | Igen / Nem | EE-gen / nem
Sorry / Excuse me | Bocsánat | BO-chah-not
I don't understand | Nem értem | nem AYR-tem
Do you speak English? | Beszél angolul? | BE-sayl ON-go-lool
How much is it? | Mennyibe kerül? | MEN-nyee-beh KE-rewl
The bill, please | A számlát, kérem | o SAHM-laht KAY-rem
Where is the …? | Hol van a …? | hol von o
Toilet | mosdó / WC | MOSH-doh / VAY-tsay
Entrance / Exit | Bejárat / Kijárat | BE-yah-rot / KEE-yah-rot
Push / Pull (on doors) | Tolni / Húzni | TOL-nee / HOOZ-nee
Open / Closed | Nyitva / Zárva | NYIT-vo / ZAHR-vo
Ticket / Monthly pass | jegy / bérlet | yedj / BAYR-let
Next stop | Következő megálló | KUH-vet-ke-zuh MEG-ahl-loh
Help! | Segítség! | SHE-geet-shayg
Water | víz | veez
Cheers! | Egészségedre! | EH-gays-shay-ged-reh
Emergency number (EU) | 112 | –
```
The pronunciation is only a rough guide: ask a Hungarian to say the words.

**3. The core app (22 min).** You build it yourselves, with Claude Code. Here is help with the basics: the order of the steps, why each step comes there, and how you know it works.

**First, the plan (4 min).** Start Claude Code with this prompt and read the plan together before any code is written:
> We are building a flashcard web app: one `index.html` and one `core.js`, no server, no libraries, it must work offline on a phone. It loads `decks/hungarian.json` (format: …paste one card…). Make a plan in 4 small steps. No code yet. For each step tell us: what it does, why it comes in this order, and how we can test it in the browser. Use simple English.

Check the plan against the 4 steps below. If Claude's plan is different, ask it why, and decide together.

| Step | What | Why in this order | Test it (done when) |
|---|---|---|---|
| a (5 min) | The page shows one card's `front` from the deck | First prove that the data arrives. If the file does not load, nothing else matters | You see "Hi / Bye (informal)" on the page |
| b (5 min) | Tap → shows `back`. Two buttons: *I knew it* / *Not yet* → next card | This is the heart of active recall: think first, then look | You can go through 3 cards with the buttons |
| c (4 min) | *Not yet* cards go to the end of the line. The round ends when the line is empty | Repeating what you don't know is the second learning rule. A simple line (queue) is enough today; boxes can come later | Answer *Not yet* on one card: it comes back at the end |
| d (4 min) | Save progress in `localStorage`. Skip a card with no `back`, with a short message | Progress must survive closing the phone. Broken data must never crash the app | Reload the page: you continue where you were. Delete one `back`: the app still works |

**Key ideas (ask your Claude if a word is new):**
- **`fetch`** reads a file. Like asking a colleague to bring you a folder: it takes a moment, so the code waits for it.
- **`localStorage`** is a small notebook inside the browser, on this device only. Nobody else can see it, and it stays after the page is closed.
- **Queue** = a line at the shop: new cards go to the end, the first one comes next.
- **Why no framework (React etc.)?** For one page with two buttons it adds more to learn than it saves. Plain JavaScript also works offline as one file.
- **Why a small local server?** If you just double-click `index.html`, the browser will not let the page read `hungarian.json`. This is a security rule: otherwise any downloaded web page could read the files on your computer. So run `python -m http.server 8000` in the project folder and open `http://localhost:8000`. (Later, `deck.py build` puts everything into one file, and then no server is needed.)

After each step: the driver runs it, a navigator says *what they expect to see* **before** it runs. If the result is different, find out why before you continue.

**4. On the phone (5 min).** Open the app with the Hungarian deck on one phone: the phone must be on the same Wi-Fi as the laptop; open `http://<the laptop's IP address>:8000`. Everyone does a short round. Write down what was missing: this is input for the brainstorm.

**Done when:** the Hungarian quiz works on a phone, it is committed, and you have two short lists: "hard when merging" and "missing in the app".

---

## Brainstorm (20 min)

The goal: **4 decks and 4 features**, one of each per person. The ideas come from you first, then the AI makes them sharper, then the team decides.

> **Why this order (you → AI → team)?**
> - **You first:** if the AI speaks first, everyone's ideas start to look like the AI's ideas. Your own ideas come from your own problems, and those are the most useful.
> - **Then the AI:** it is good at asking questions, finding risks and adding what you missed. It is not good at knowing what *you* need, so it must not choose.
> - **Then the team:** the people who build and use the app decide. Votes with clear criteria are fairer than "whoever speaks loudest".
> - **Why the 4 criteria?** *Useful*: we only build what we will use. *Possible*: a half-finished feature helps nobody. *Independent*: four people must work at the same time without blocking each other. *Safe*: our rules.

**1. Alone, without AI (4 min).** Write 2 deck ideas (which words would help you most at work?) and 2 feature ideas (what would make you open this app every day?). Use your notes from the phone test.

**2. With your own Claude (6 min).** Use this prompt (your own words are fine):
> Here are my ideas for flashcard decks and app features: … Limits: one person builds one feature alone in 45 minutes; offline, no server, no login, no personal data; features plug into a shared core. Please: (1) ask me 2 questions that make my ideas clearer; (2) say which ideas are too big for 45 minutes and how to make them smaller; (3) add 1 idea I didn't think of. Don't choose for me.

Choose your best deck idea and your best feature idea. Mark if an idea came from you or from Claude.

**3. Together (6 min).** Everyone presents their 2 ideas in 1 minute. Put them on one board with the starting proposal (decks: web, Python, internet, workplace; features: study pet, deck tools, QR share, design). Ask **one shared Claude** on the big screen: *"Which ideas are too similar, too risky for 45 minutes, or missing? Don't choose for us."* Agree or disagree, and say why.

**4. Decide (4 min).** Each person has **3 dots** to vote. An idea is good if it is **useful** (we will really use it), **possible** (one person, 45 minutes), **independent** (works through the contract) and **safe** (offline, no personal data). Rules:
- **Deck tools** (validate + merge + build) must stay: without it, nobody can put the parts together.
- Every person gets exactly **one deck and one feature**. Try to fit them to your own project, but swapping is fine.
- For a new feature, write 3 lines: what it does, what you learn, done when.

Write the result in `IDEAS.md` (all ideas, the votes, the final table, one line why for each rejected idea). Send the final table by e-mail to **[mentor e-mail]** (subject: `TEAM <YYYY-MM-DD> IDEAS`). **Don't wait for an answer: start the contract.** If an answer comes later and changes something, you adapt in Phase 1.

---

## Contract – Together (15 min)

The contract is how four people can build separately and still fit together. Every problem from merging the Hungarian deck should have a rule here. Write `CONTRACT.md` from this proposal and change it to fit your final table.

> **Why a contract?** Think of a car factory: one team makes the wheels, another the car body. They never meet, but the wheels fit, because the size of the screws was agreed first. Our "screws" are the deck format, the file owners and the core's functions.
> - **Why unique `id`s?** When four decks are merged, the program must know which card is which, even if two cards have the same word.
> - **Why "only your own files"?** If two people change the same file at the same time, git cannot always merge it, and someone's work gets lost.
> - **Why events (`on("answer", …)`)?** The core says "a card was answered" and does not care who listens. So the pet, and any feature added next year, can join without changing the core. The other option, the core calling each feature directly, means changing the core for every new feature.
> - **Why CSS variables?** The design owner changes one colour in one place, and all features follow. Otherwise every feature has its own colours and the app looks like four apps.
> - **Why a protected `main` and branches?** `main` must always work. Everyone experiments on their own branch, and only reviewed, working code goes into `main`.

**Deck format** (`decks/<deck-id>.json`):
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
`type`: `gap`, `meaning`, `phrase`, `phrasal`, `survival`. Convert `hungarian.json` to this format.

**Files – who owns what** (use the names from your final table):
```
index.html, core.js   core (together)
style.css             design (B2)
features/pet.js       study pet (A1)
features/qr.js        QR share (B1)
tools/deck.py         deck tools + build (A2)
decks/*.json          one deck per person + hungarian.json
```
You only change **your own files**. Need a change elsewhere? Write it under "Change requests" in `CONTRACT.md`. It is decided in Phase 2.

**How a feature plugs into the core** (add these to the core now, with Claude Code):
```js
PocketQuiz.on("deckLoaded", (deck) => { ... });
PocketQuiz.on("answer", ({ card, knew }) => { ... }); // knew = true / false
PocketQuiz.getDeck();
PocketQuiz.loadDeck(deckObject);
PocketQuiz.storage("pet"); // { get(key), set(key, value) } – own space in localStorage
PocketQuiz.addButton("Share", onClick);
```
**Design rule:** features use only CSS variables from `style.css` (e.g. `var(--color-main)`).
**Git:** `main` is protected. Everyone works on their own branch. You merge only in Phase 2.

**Done when:** `CONTRACT.md` is committed, the Hungarian deck works in the new format, and a test feature can listen to `answer`.

---

## Phase 1 – Alone (12:15–14:30)

Plan your own time: your deck (25 min), your feature (45 min), lunch (30–60 min) and the short status e-mail (5 min). Don't look at the others' decks until Phase 2: we want to see what each of you finds on your own.

> **Why alone, and why not look at the others?** Each of you meets different words in your own project. If you copy, the dictionary gets smaller, not bigger. And in real teams you often can't ask: the contract must be enough.
> **Why the words from your own work?** A word you met in a real sentence, when you needed it, is the word you will need again. A random "top 100 IT words" list is easy to make and easy to forget.
> **Why by hand first?** Only you know which words you didn't understand. The AI can turn them into good cards, but it can't know what is hard for you.
> **Why plan first with Claude Code, even for a small feature?** In a plan you see mistakes in 1 minute. In code you find them after 20 minutes.

### Your deck (25 min)

| Intern | Deck (starting proposal) | Where to find your words |
|---|---|---|
| A1 | `en-web` – Web, HTML & JavaScript | DevTools, HTML/CSS/JS docs, your A1 code |
| A2 | `en-python` – Python, files & error messages | Python errors and warnings, library docs, your A2 code |
| B1 | `en-internet` – Internet, servers & APIs | robots.txt, HTTP, crawler and API docs, your B1 code |
| B2 | `en-work` – Workplace & customer communication | e-mails, status reports, website texts, the starter list below |

1. **By hand first (no AI, 8 min):** write at least **10 words or phrases** from your own work that you didn't fully understand into `my-words.txt`: `word | the sentence where I saw it | where`.
2. **Card-maker prompt (10 min):** the contract's deck format, "exact `source` line", "simple English, B1", "JSON only", one example card. At least **12 cards**.
3. **Check and test (7 min):** check 3 cards by hand (is the `source` in your list? is the meaning right?). Load the deck in the app and commit it.

**Starter list for B2:**
```
Could you clarify what you mean by …? | Could you clarify what you mean by "done"? | workplace phrase
I'm blocked because … | I'm blocked because I need access to the sample files. | status e-mail
I suggest A, because … | I suggest A, because it is faster to test. | status e-mail
Let me double-check. | Let me double-check the numbers before I send it. | workplace phrase
```

### Your feature (45 min)
Plan first with Claude Code, then build in small steps. Use only the contract. If your team chose a different feature in the brainstorm, follow your 3 lines in `IDEAS.md`.

- **A1 – Study pet** (`features/pet.js`): a small creature (emoji or simple shapes) that grows one stage after every 5 *I knew it*. Data only in `PocketQuiz.storage("pet")`. *If you have time:* it gets sad after 2 days without study (test it with a fake date). **Why:** learning works only if you come back every day; a small reward helps you come back. **Learn:** ask your Claude for a 5-line lesson on gamification and streaks, and when they become unhealthy.
- **A2 – Deck tools** (`tools/deck.py`), always needed: `validate` (all fields, unique `id`, non-empty `source`), `merge` (one `studio-dictionary.json` + a list of duplicates and conflicts), `build` (everything into **one** `pocket-quiz.html` for the phone). A test with a broken deck must fail. **Why:** four people's work only becomes one product if a program checks and joins it; a human would miss a double `id`. **Learn:** the same "check before you trust" idea as your infopack quote check.
- **B1 – QR share** (`features/qr.js`): a *Share* button shows the current deck as a QR code; if the deck is too big for one code, the app says so clearly. The QR library is inside the project (offline). *If you have time:* import by camera. **Why:** the dictionary grows only if decks move easily between people, and QR needs no internet, no account and no e-mail address (so no personal data). **Learn:** ask your Claude what is inside a QR code and how much data fits; explain it in 2 sentences.
- **B2 – Design** (`style.css`): CSS variables (colours, font sizes), light and dark mode, buttons at least 44 px, readable at 390 px. *If you have time:* watch one other intern use the app for 1 minute and fix where they hesitated. **Why:** if the buttons are too small or the text is hard to read on a bus, nobody uses the app, however good the cards are. **Learn:** your visitor-checklist eye, now on an app.

**Everyone:** 3 lines in the README about your feature (what it does, how to test it). Last 5 minutes: ask your mentor Claude 2 questions about your own code, and answer them in your own words.

---

## Phase 2 – Together (14:30–14:50)

> **Why this order?** Design first, because it only changes the look and rarely breaks anything. Deck tools next, because the build needs them. The features that add behaviour come last, one by one, so if something breaks you know which one it was.
> **Why turn a broken feature off instead of fixing it?** With 20 minutes left, a working app with three features is better than a broken app with four. The fix goes on tomorrow's list. Real teams do the same before a release.
> **Why explain someone else's feature?** If you can explain it in your own words, the team really works as a team: any of you can maintain any part. It also shows if the owner's README was clear.

1. **Merge (8 min):** in this order: design → deck tools → the other features. After each merge, open the app. If a feature breaks the core, **turn it off** and write it down.
2. **Dictionary + build (6 min):** `deck.py merge`, decide the 2 most important conflicts together (the rest go in a list), then `deck.py build` → `pocket-quiz.html` on all 4 phones.
3. **Demo e-mail (6 min):** agree who records the video and who sends the e-mail, and start writing. The deadline is **16:30**, so you have time to do it well: see below.

## Demo e-mail to Andris
Andris is not in the room today, so the demo is **one team e-mail** to **[mentor e-mail]**, subject `TEAM <YYYY-MM-DD> DEMO`, sent **by 16:30 at the latest**:
- **A short screen recording** (max 1 minute) or 3 screenshots of the app on a phone: the Hungarian deck, the studio dictionary, every feature that works. **No faces, no names, no voices of other people in the video.**
- **Everyone explains someone else's feature** in 3–4 sentences, in their own words, **without AI** (A1 explains B1's, B1 explains A1's, A2 explains B2's, B2 explains A2's). Put your intern ID under your text.
- One idea from the brainstorm that the AI made better, and how.
- Link to the repository, and the list of features that were turned off (with the reason).

One person sends it, everyone checks it first.

## Done when
- One `pocket-quiz.html` works offline on 4 phones, with the Hungarian deck and a merged studio dictionary of **40+ cards**, every card with a `source`.
- All four features are merged, or turned off with a written reason.
- `IDEAS.md` and `CONTRACT.md` are committed.
- Everyone can explain their own part and one other part.

## Key rules
- Cards only from your own word list, each with a `source` line.
- Everything stays on the device: no server, no upload, no login.
- No personal data in word lists, cards or prompts: copy sentences, not names or e-mail addresses.
- You only change your own files. In the brainstorm the AI may question and add ideas, but **the team decides**.

## Reuse
- **For you:** add 5 new words every day, rebuild, study on the bus. The app works for any school subject.
- **For the studio:** the studio dictionary and the Hungarian deck go to every new intern and foreign participant on day 1. The "if you have time" steps and the rejected ideas in `IDEAS.md` are a ready to-do list for tomorrow or for the next interns.

## Status e-mail
- **Short (when you go to lunch):** what is done, what is next.
- **Full (14:50):** under DONE your deck (number of cards) and your feature (how you know it works). Your word list and your brainstorm ideas go under "DID MYSELF WITHOUT AI". In WHAT I LEARNED, one sentence about the contract or the brainstorm.
