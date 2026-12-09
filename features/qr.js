// QR share (owner: B1). Uses only the contract API + the QR library inside the repo
// (features/lib/qrcode.js, MIT licence, works offline).
//
// A "Share deck" button shows the current deck as a QR code.
// Inside the code: "PQ1:" + a short JSON form of the deck (see pack() below), so more cards fit.
// One QR code holds at most 2953 bytes (version 40, error correction L). If the deck is bigger,
// the app says so clearly.
// "Import deck (QR)" is the other side: scan with the camera (Chrome on Android has a built-in
// QR reader, BarcodeDetector) or paste the text from the code. The deck then opens in the app.
(function () {
  "use strict";

  var MAX_BYTES = 2953;
  var PREFIX = "PQ1:";

  if (typeof qrcode !== "function") {
    console.error("QR share: features/lib/qrcode.js is not loaded");
    return;
  }
  qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"]; // Hungarian letters (ő, ű) need UTF-8

  // Short format, nothing is lost:
  //   [deck, title, owner, lang, commonType or "", [[idEnd, front, back, source, (type)], ...]]
  //   idEnd = the id without "<deck>-" ; type is only stored per card if the cards have different types.
  function pack(deck) {
    var types = deck.cards.map(function (c) { return c.type; });
    var common = types.every(function (t) { return t === types[0]; }) ? types[0] : "";
    var start = deck.deck + "-";
    return PREFIX + JSON.stringify([deck.deck, deck.title, deck.owner, deck.lang, common,
      deck.cards.map(function (c) {
        var id = String(c.id).indexOf(start) === 0 ? String(c.id).slice(start.length) : "=" + c.id;
        var row = [id, c.front, c.back, c.source];
        if (!common) row.push(c.type);
        return row;
      })]);
  }

  // The other side (import): turns the QR text back into a contract deck.
  function unpack(text) {
    if (text.indexOf(PREFIX) !== 0) throw new Error("This QR code is not a Pocket Quiz deck.");
    var a = JSON.parse(text.slice(PREFIX.length));
    return { deck: a[0], title: a[1], owner: a[2], lang: a[3], cards: a[5].map(function (r) {
      return { id: r[0].charAt(0) === "=" ? r[0].slice(1) : a[0] + "-" + r[0], front: r[1], back: r[2], source: r[3], type: a[4] || r[4] };
    }) };
  }
  window.PocketQuizQR = { pack: pack, unpack: unpack }; // for tests and a future camera import

  function byteLength(text) {
    return new TextEncoder().encode(text).length;
  }

  // ---------- the panel (own element, styled only with CSS variables) ----------
  var panel = document.createElement("div");
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-label", "Share deck");
  panel.style.cssText = "position:fixed;inset:0;z-index:10;display:flex;align-items:center;justify-content:center;" +
    "padding:16px;background:rgba(0,0,0,0.55);";
  panel.innerHTML =
    '<div style="background:var(--color-card,#fff);color:var(--color-text,#222);border-radius:18px;' +
    'padding:20px;width:100%;max-width:420px;text-align:center;box-shadow:var(--shadow,none);">' +
    '<h2 style="margin:0 0 6px;font-size:1.2rem;"></h2>' +
    '<p class="qr-text" style="margin:0 0 12px;color:var(--color-muted,#555);font-size:0.95rem;"></p>' +
    '<div class="qr-image" style="background:#fff;border-radius:12px;"></div>' +
    '<p class="qr-size" style="margin:10px 0 14px;font-size:0.85rem;color:var(--color-muted,#555);"></p>' +
    '<button type="button" style="width:100%;">Close</button></div>';
  document.body.appendChild(panel);

  var title = panel.querySelector("h2");
  var text = panel.querySelector(".qr-text");
  var image = panel.querySelector(".qr-image");
  var size = panel.querySelector(".qr-size");
  var closeBtn = panel.querySelector("button");

  function close() { panel.hidden = true; image.innerHTML = ""; }
  closeBtn.addEventListener("click", close);
  panel.addEventListener("click", function (e) { if (e.target === panel) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) close(); });

  function open() {
    panel.hidden = false;
    closeBtn.focus();
  }

  // ---------- share ----------
  function share() {
    var deck = PocketQuiz.getDeck();
    if (!deck) return;
    var data = pack(deck);
    var bytes = byteLength(data);
    title.textContent = "Share: " + deck.title;
    image.innerHTML = "";

    if (bytes > MAX_BYTES) {
      text.textContent = "This deck is too big for one QR code.";
      size.textContent = "It has " + deck.cards.length + " cards = " + bytes + " bytes. One QR code holds at most " +
        MAX_BYTES + " bytes. Share a smaller deck, or split this one.";
      open();
      return;
    }

    try {
      var qr = qrcode(0, "L"); // 0 = choose the smallest size that fits
      qr.addData(data, "Byte");
      qr.make();
      image.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 4, scalable: true });
      var svg = image.querySelector("svg");
      svg.setAttribute("role", "img");
      svg.setAttribute("aria-label", "QR code of the deck " + deck.title);
      svg.style.width = "100%";
      svg.style.height = "auto";
      svg.style.display = "block";
      text.textContent = "Scan this code with another phone.";
      size.textContent = deck.cards.length + " cards · " + bytes + " of " + MAX_BYTES + " bytes · " +
        qr.getModuleCount() + "×" + qr.getModuleCount() + " squares";
    } catch (err) {
      text.textContent = "Could not make the QR code.";
      size.textContent = String(err);
    }
    open();
  }

  PocketQuiz.addButton("Share deck (QR)", share);

  // ---------- import (the other side): camera or pasted text -> deck ----------
  var canScan = "BarcodeDetector" in window && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

  var imp = document.createElement("div");
  imp.hidden = true;
  imp.setAttribute("role", "dialog");
  imp.setAttribute("aria-modal", "true");
  imp.setAttribute("aria-label", "Import deck");
  imp.style.cssText = panel.style.cssText;
  imp.innerHTML =
    '<div style="background:var(--color-card,#fff);color:var(--color-text,#222);border-radius:18px;' +
    'padding:20px;width:100%;max-width:420px;text-align:center;box-shadow:var(--shadow,none);">' +
    '<h2 style="margin:0 0 6px;font-size:1.2rem;">Import a deck</h2>' +
    '<p class="imp-help" style="margin:0 0 12px;color:var(--color-muted,#555);font-size:0.95rem;"></p>' +
    '<video playsinline muted hidden style="width:100%;border-radius:12px;background:#000;margin-bottom:10px;"></video>' +
    '<button type="button" class="imp-camera" style="width:100%;margin-bottom:10px;">Scan with camera</button>' +
    '<textarea rows="4" aria-label="Text from the QR code" placeholder="PQ1:[...]" style="width:100%;font:inherit;' +
    'font-size:0.9rem;padding:8px;border-radius:10px;border:1px solid var(--color-border,#ccc);' +
    'background:var(--color-bg,#fff);color:inherit;"></textarea>' +
    '<p class="imp-msg" role="status" style="min-height:1.4em;margin:8px 0;font-size:0.9rem;color:var(--color-warn,#b23c0c);"></p>' +
    '<div style="display:flex;gap:10px;"><button type="button" class="imp-load" style="flex:1;">Load deck</button>' +
    '<button type="button" class="imp-close" style="flex:1;">Close</button></div></div>';
  document.body.appendChild(imp);

  var help = imp.querySelector(".imp-help");
  var video = imp.querySelector("video");
  var cameraBtn = imp.querySelector(".imp-camera");
  var input = imp.querySelector("textarea");
  var msg = imp.querySelector(".imp-msg");
  var stream = null;

  help.textContent = canScan
    ? "Scan a Pocket Quiz QR code with the camera, or paste the text from the code."
    : "This browser cannot scan with the camera. Scan the code with your phone's camera app, copy the text and paste it here.";
  cameraBtn.hidden = !canScan;

  function stopCamera() {
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    stream = null;
    video.hidden = true;
    video.srcObject = null;
  }

  function closeImport() { stopCamera(); imp.hidden = true; }

  function loadFromText(raw) {
    try {
      var deck = unpack(String(raw).trim());
      if (!Array.isArray(deck.cards) || deck.cards.length === 0) throw new Error("the deck has no cards.");
      PocketQuiz.loadDeck(deck);
      closeImport();
    } catch (err) {
      msg.textContent = "Could not load it: " + (err && err.message ? err.message : err);
    }
  }

  function cameraError(err) {
    stopCamera();
    msg.textContent = "Camera not available: " + (err && err.message ? err.message : err) +
      ". Paste the text from the code instead.";
  }

  function scan() {
    msg.textContent = "";
    var detector;
    try { detector = new BarcodeDetector({ formats: ["qr_code"] }); } catch (err) { cameraError(err); return; }

    function look() {
      if (!stream) return; // the panel was closed
      detector.detect(video).then(function (codes) {
        if (codes.length) {
          input.value = codes[0].rawValue;
          stopCamera();
          loadFromText(input.value);
        } else {
          setTimeout(look, 250); // try again 4 times a second
        }
      }).catch(cameraError);
    }

    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }).then(function (s) {
      stream = s;
      video.srcObject = s;
      video.hidden = false;
      return video.play();
    }).then(look).catch(cameraError);
  }

  cameraBtn.addEventListener("click", scan);
  imp.querySelector(".imp-load").addEventListener("click", function () { loadFromText(input.value); });
  imp.querySelector(".imp-close").addEventListener("click", closeImport);
  imp.addEventListener("click", function (e) { if (e.target === imp) closeImport(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !imp.hidden) closeImport(); });

  PocketQuiz.addButton("Import deck (QR)", function () {
    msg.textContent = "";
    input.value = "";
    imp.hidden = false;
    (canScan ? cameraBtn : input).focus();
  });
})();
