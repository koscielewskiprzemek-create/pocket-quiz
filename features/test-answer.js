// Test feature for the contract check: "a test feature can listen to 'answer'".
// It uses only the contract API. Remove it from index.html in Phase 2.
(function () {
  var store = PocketQuiz.storage("test");
  var btn = PocketQuiz.addButton("Test: answers 0", function () {
    alert("Deck: " + PocketQuiz.getDeck().title + "\nAnswers counted: " + (store.get("count") || 0));
  });

  PocketQuiz.on("deckLoaded", function (deck) {
    console.log("[test] deck loaded:", deck.deck, deck.cards.length, "cards");
  });

  PocketQuiz.on("answer", function (e) {
    var n = (store.get("count") || 0) + 1;
    store.set("count", n);
    btn.textContent = "Test: answers " + n;
    console.log("[test] answer:", e.card.id, e.knew ? "knew" : "not yet");
  });
})();
