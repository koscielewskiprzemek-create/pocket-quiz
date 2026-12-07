# 2 questions about your own code (Phase 1, last 5 minutes)

Answer in your own words, without AI. Open the file and look at the code first.
Then tell Claude your answer: Claude says if it is right and explains what is missing.

## A1 – Study pet (features/pet.js)
1. Where does the pet keep its data, and why can't another feature break it?
2. What does `?petDate=...` in the address do, and why do we need it to test the sad pet?

## A2 – Deck tools (tools/deck.py)
1. Why does `validate` check the `id`s of ALL decks together, not one deck at a time?
2. Why does `build` change `</script` to `<\/script` inside the page?

## B1 – QR share (features/qr.js)
1. Why does `pack()` write the `id` without the deck name, and the `type` only once?
2. What happens when a deck is bigger than 2953 bytes, and why is that number the limit?

## B2 – Design (style.css)
1. Why do the features use `var(--color-main)` and not a colour like `#3b5bdb`?
2. How does the app know that the phone is in dark mode?
