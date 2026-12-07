// Study pet (owner: A1). Uses only the contract API.
// The pet grows one stage after every 5 "I knew it". All data is in PocketQuiz.storage("pet").
// Extra: the pet is sad after 2 days without study.
// Test the sad pet with a fake date: open the app with ?petDate=2026-12-10 in the address.
(function () {
  "use strict";

  var STAGES = [
    { face: "🥚", name: "Egg" },
    { face: "🐣", name: "Chick" },
    { face: "🐥", name: "Little bird" },
    { face: "🐤", name: "Bird" },
    { face: "🐔", name: "Big bird" }
  ];
  var PER_STAGE = 5;
  var SAD_AFTER_DAYS = 2;

  var pet = PocketQuiz.storage("pet");

  function today() {
    var m = /[?&]petDate=(\d{4})-(\d{2})-(\d{2})/.exec(location.search); // fake date for testing
    var d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()); // midnight, local time
  }

  function dayText(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function daysWithoutStudy() {
    var last = pet.get("lastStudy");
    if (!last) return 0;
    var p = last.split("-");
    var lastDay = new Date(+p[0], +p[1] - 1, +p[2]);
    return Math.round((today() - lastDay) / 86400000);
  }

  function state() {
    var knew = pet.get("knew") || 0;
    var stage = Math.min(Math.floor(knew / PER_STAGE), STAGES.length - 1);
    var grown = stage === STAGES.length - 1;
    return {
      knew: knew,
      stage: stage,
      toNext: grown ? 0 : PER_STAGE - (knew % PER_STAGE),
      sad: daysWithoutStudy() >= SAD_AFTER_DAYS
    };
  }

  function label(s, justGrew) {
    var st = STAGES[s.stage];
    if (justGrew) return "🎉 " + st.face + " Your pet grew: " + st.name + "!";
    if (s.sad) return "😢 " + st.face + " Your pet misses you";
    if (s.toNext === 0) return st.face + " " + st.name + " · fully grown";
    return st.face + " " + st.name + " · " + s.toNext + " to grow";
  }

  function explain() {
    var s = state();
    var msg = "Study pet: " + STAGES[s.stage].name + " (stage " + (s.stage + 1) + " of " + STAGES.length + ").\n" +
      "\"I knew it\" answers: " + s.knew + ".\n";
    msg += s.toNext ? "It grows after " + s.toNext + " more.\n" : "It is fully grown!\n";
    if (s.sad) msg += "It is sad: no study for " + daysWithoutStudy() + " days. Answer one card to cheer it up.";
    alert(msg);
  }

  var button = PocketQuiz.addButton(label(state()), explain);

  PocketQuiz.on("answer", function (e) {
    var before = state().stage;
    pet.set("lastStudy", dayText(today())); // any answer counts as study today
    if (e.knew) pet.set("knew", (pet.get("knew") || 0) + 1);
    var s = state();
    button.textContent = label(s, s.stage > before);
  });
})();
