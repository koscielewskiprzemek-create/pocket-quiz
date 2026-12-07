// Pocket Quiz – core app (plain JavaScript, no libraries, works offline).
// Owner: the whole team (see CONTRACT.md).
//
// Phase 0 steps:
//   a) show one card's front   b) tap -> back, "I knew it" / "Not yet"
//   c) "Not yet" -> end of the queue, round ends when the queue is empty
//   d) progress in localStorage, cards with no "back" are skipped
//
// Contract API for features (features/*.js):
//   PocketQuiz.on("deckLoaded", deck => ...)
//   PocketQuiz.on("answer", ({ card, knew }) => ...)
//   PocketQuiz.getDeck()
//   PocketQuiz.loadDeck(deckObject)
//   PocketQuiz.storage("name") -> { get(key), set(key, value) }
//   PocketQuiz.addButton("Label", onClick)

(function () {
  "use strict";

  // Decks the app offers. deck.py build can instead put the decks inside the page:
  //   <script>window.POCKET_QUIZ_DECKS = [ {deck...}, {deck...} ];</script>
  // A missing file is skipped (only a message in the console).
  var DECK_FILES = ["decks/hungarian.json", "decks/studio-dictionary.json"];
  var PREFIX = "pocketQuiz.";

  var deck = null;  // the current deck object { deck, title, owner, lang, cards }
  var queue = [];   // indexes of cards still to study; queue[0] = current card
  var known = 0;    // cards known at the first try in this round
  var missed = [];  // indexes of cards answered "Not yet" in this round
  var listeners = {};
  var decks = [];   // all decks that can be chosen

  var el = {};
  function $(id) { return document.getElementById(id); }

  // ---------- events ----------
  function on(name, fn) {
    (listeners[name] = listeners[name] || []).push(fn);
  }

  function emit(name, data) {
    (listeners[name] || []).forEach(function (fn) {
      // A broken feature must never break the core.
      try { fn(data); } catch (e) { console.error("Feature error in '" + name + "' listener:", e); }
    });
  }

  // ---------- storage: own space per name in localStorage ----------
  function storage(name) {
    var key = PREFIX + "feature." + name;
    function read() {
      try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { return {}; }
    }
    return {
      get: function (k) { return read()[k]; },
      set: function (k, v) { var d = read(); d[k] = v; localStorage.setItem(key, JSON.stringify(d)); }
    };
  }

  // ---------- d) progress in localStorage (one entry per deck) ----------
  function progressKey() { return PREFIX + "progress." + deck.deck; }

  function saveProgress() {
    localStorage.setItem(progressKey(), JSON.stringify({ count: deck.cards.length, queue: queue, known: known, missed: missed }));
  }

  function loadProgress() {
    try {
      var saved = JSON.parse(localStorage.getItem(progressKey()));
      // Use saved progress only if it still fits this deck.
      if (saved && saved.count === deck.cards.length && Array.isArray(saved.queue) &&
          saved.queue.every(function (i) { return i >= 0 && i < deck.cards.length; })) {
        queue = saved.queue;
        known = saved.known || 0;
        missed = Array.isArray(saved.missed) ? saved.missed : [];
        return true;
      }
    } catch (e) { /* broken data: start fresh */ }
    return false;
  }

  function newRound() {
    queue = deck.cards.map(function (_, i) { return i; });
    known = 0;
    missed = [];
    saveProgress();
  }

  // ---------- load a deck ----------
  // Accepts the contract format { deck, title, cards: [...] } or a plain array of cards.
  function normalize(data) {
    if (Array.isArray(data)) data = { deck: "unnamed", title: "Deck", cards: data };
    if (!data || !Array.isArray(data.cards)) throw new Error("This is not a deck: 'cards' is missing.");
    if (!data.deck) data.deck = "unnamed";
    if (!data.title) data.title = data.deck;
    return data;
  }

  function loadDeck(deckObject) {
    deck = normalize(deckObject);
    if (!decks.some(function (d) { return d.deck === deck.deck; })) {
      decks.push(deck);
      renderDeckPicker();
    }
    el.picker.value = deck.deck;
    if (deck.cards.length === 0) {
      el.card.hidden = true;
      el.buttons.hidden = true;
      el.status.textContent = "The deck \"" + deck.title + "\" is empty.";
      emit("deckLoaded", deck);
      return;
    }
    if (!loadProgress()) newRound();
    emit("deckLoaded", deck);
    showCurrent();
  }

  function getDeck() { return deck; }

  // ---------- a) show one card's front ----------
  function hasBack(card) {
    return card && typeof card.back === "string" && card.back.trim() !== "";
  }

  function isUsable(card) {
    return hasBack(card) && typeof card.front === "string" && card.front.trim() !== "";
  }

  function updateProgress() {
    var total = deck.cards.length;
    var done = total - queue.length;
    el.progress.style.width = (total ? Math.round(done / total * 100) : 0) + "%";
    el.progressBar.setAttribute("aria-valuenow", String(done));
    el.progressBar.setAttribute("aria-valuemax", String(total));
  }

  function showCurrent() {
    el.message.textContent = "";

    // d) skip cards with no "back" (or no "front"): short message, no crash
    var skipped = 0;
    while (queue.length > 0 && !isUsable(deck.cards[queue[0]])) {
      queue.shift();
      skipped++;
    }
    if (skipped > 0) {
      el.message.textContent = "Skipped " + skipped + " card(s) with no answer.";
      saveProgress();
    }

    if (queue.length === 0) { endRound(); return; }

    var card = deck.cards[queue[0]];
    el.card.hidden = false;
    el.front.textContent = card.front;
    el.back.textContent = card.back;
    el.back.hidden = true;
    el.hint.hidden = false;
    el.buttons.hidden = true;
    el.restart.hidden = true;
    el.card.classList.remove("flipped");
    el.status.textContent = deck.title + " · cards left: " + queue.length + " / " + deck.cards.length;
    updateProgress();
  }

  // ---------- b) tap -> back ----------
  function flip() {
    if (!deck || queue.length === 0 || !el.back.hidden) return;
    el.back.hidden = false;
    el.hint.hidden = true;
    el.buttons.hidden = false;
    el.card.classList.add("flipped");
    el.knew.focus();
  }

  // ---------- c) answer buttons and queue ----------
  function answer(knew) {
    if (!deck || queue.length === 0 || el.back.hidden) return;
    var current = queue.shift();
    if (knew) {
      if (missed.indexOf(current) === -1) known++; // count only "knew it at the first try"
    } else {
      queue.push(current); // "Not yet" -> end of the queue
      if (missed.indexOf(current) === -1) missed.push(current);
    }
    saveProgress();
    emit("answer", { card: deck.cards[current], knew: knew });
    showCurrent();
  }

  function endRound() {
    el.card.hidden = true;
    el.buttons.hidden = true;
    el.restart.hidden = false;
    el.status.textContent = deck.title + " · Round finished! You knew " + known + " card(s) at the first try.";
    updateProgress();
    saveProgress();
    el.restart.focus();
  }

  // ---------- feature buttons ----------
  function addButton(label, onClick) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.addEventListener("click", function (e) {
      try { onClick(e); } catch (err) { console.error("Feature button '" + label + "' failed:", err); }
    });
    // Features call this while the page is still loading (before start()), so find the box now.
    $("feature-buttons").appendChild(b);
    return b;
  }

  // ---------- deck picker ----------
  function renderDeckPicker() {
    el.picker.innerHTML = "";
    decks.forEach(function (d) {
      var o = document.createElement("option");
      o.value = d.deck;
      o.textContent = d.title + " (" + d.cards.length + ")";
      el.picker.appendChild(o);
    });
    el.pickerRow.hidden = decks.length < 2;
  }

  function fetchDeck(url) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error(url + ": HTTP " + res.status);
      return res.json();
    });
  }

  // ---------- start ----------
  function start() {
    ["status", "card", "front", "back", "hint", "buttons", "message", "restart"].forEach(function (id) { el[id] = $(id); });
    el.knew = $("btn-knew");
    el.notYet = $("btn-notyet");
    el.restart = $("btn-restart");
    el.picker = $("deck-picker");
    el.pickerRow = $("deck-picker-row");
    el.progress = $("progress");
    el.progressBar = $("progress-bar");

    // Keyboard on a laptop: Space/Enter = flip, 1 = I knew it, 2 = Not yet
    document.addEventListener("keydown", function (e) {
      if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.key === "1") answer(true);
      else if (e.key === "2") answer(false);
    });

    el.card.addEventListener("click", flip);
    el.card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
    });
    el.knew.addEventListener("click", function () { answer(true); });
    el.notYet.addEventListener("click", function () { answer(false); });
    el.restart.addEventListener("click", function () { newRound(); showCurrent(); });
    el.picker.addEventListener("change", function () {
      var d = decks.filter(function (x) { return x.deck === el.picker.value; })[0];
      if (d) loadDeck(d);
    });

    var embedded = window.POCKET_QUIZ_DECKS;
    var source = Array.isArray(embedded)
      ? Promise.resolve(embedded)                       // one-file build: no server needed
      : Promise.all(DECK_FILES.map(function (url) {     // dev: python -m http.server 8000
          return fetchDeck(url).catch(function (err) { console.error(err); return null; });
        }));

    source.then(function (list) {
      list.forEach(function (d) {
        if (!d) return;
        try { decks.push(normalize(d)); } catch (e) { console.error(e); }
      });
      if (decks.length === 0) throw new Error("no deck could be loaded");
      renderDeckPicker();
      loadDeck(decks[0]);
    }).catch(function (err) {
      el.card.hidden = true;
      el.status.textContent = "Could not load the deck (" + err.message + "). " +
        "Start the app with: python -m http.server 8000";
    });
  }

  window.PocketQuiz = {
    on: on,
    getDeck: getDeck,
    loadDeck: loadDeck,
    storage: storage,
    addButton: addButton
  };

  // Features are loaded after core.js, so start when the whole page is ready.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
