/* =====================================================================
   lib.js — shared helpers (answer checking, hashing, time formatting).
   Used by the game (index.html) and by the tools in /tools.
   You should NOT need to edit this file.
   ===================================================================== */
(function () {
  "use strict";

  // cyrb53: a small, fast, non-cryptographic hash. It only exists so that
  // answers in puzzles.js can't be read at a glance from the page source.
  function cyrb53(str, seed) {
    seed = seed || 0;
    var h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (var i = 0, ch; i < str.length; i++) {
      ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
    h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
    h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
  }

  // Turns what a student types into a standard form, so that
  // " 16 ", "16.0", "016" and "1,000" vs "1000" all compare sensibly.
  function normalize(value) {
    var s = String(value == null ? "" : value).trim().toLowerCase();
    s = s.replace(/[−–—]/g, "-");     // fancy minus/dashes -> "-"
    s = s.replace(/^\$/, "");                        // leading dollar sign
    s = s.replace(/\.$/, "");                        // trailing period
    if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, ""); // 1,000 -> 1000
    s = s.replace(/\s+/g, "");                       // all spaces
    if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) {           // plain numbers -> canonical form
      var n = Number(s);
      if (isFinite(n)) s = String(n);
    }
    return s;
  }

  // The protected form of an answer ("h:" + hash). Made by tools/hide-answers.html.
  function answerKey(gameId, roomId, answer) {
    return "h:" + cyrb53(String(gameId) + "|" + String(roomId) + "|" + normalize(answer)).toString(16);
  }

  // expected can be one answer or a list of accepted answers.
  // Each accepted answer is either plain text ("16") or protected ("h:...").
  function isCorrect(gameId, roomId, input, expected) {
    var list = Array.isArray(expected) ? expected : [expected];
    var typed = normalize(input);
    if (typed === "") return false;
    for (var i = 0; i < list.length; i++) {
      var e = String(list[i]);
      if (e.indexOf("h:") === 0) {
        if (answerKey(gameId, roomId, input) === e) return true;
      } else if (normalize(e) === typed) {
        return true;
      }
    }
    return false;
  }

  function normalizeName(name) {
    return String(name || "").trim().toLowerCase().replace(/\s+/g, " ");
  }

  // Short code shown on the finish screen, so screenshots can be checked
  // by hand if ever needed.
  // No 0/O, 1/I/L, so codes are easy to read off a screenshot.
  var CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  function finishCode(gameId, groupName, seconds) {
    var h = cyrb53(String(gameId) + "|finish|" + normalizeName(groupName) + "|" + Math.floor(seconds));
    var code = "";
    for (var i = 0; i < 6; i++) {
      code += CODE_ALPHABET.charAt(h % CODE_ALPHABET.length);
      h = Math.floor(h / CODE_ALPHABET.length);
    }
    return code;
  }

  function formatTime(ms) {
    var neg = ms < 0;
    var total = Math.floor(Math.abs(ms) / 1000);
    var m = Math.floor(total / 60), s = total % 60;
    return (neg ? "-" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  window.EscapeLib = {
    cyrb53: cyrb53,
    normalize: normalize,
    answerKey: answerKey,
    isCorrect: isCorrect,
    finishCode: finishCode,
    normalizeName: normalizeName,
    formatTime: formatTime,
    escapeHtml: escapeHtml
  };
})();
