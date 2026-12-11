/* =====================================================================
   game.js — the escape room engine. You should NOT need to edit this.
   All content lives in puzzles.js.
   ===================================================================== */
(function () {
  "use strict";

  var app = document.getElementById("app");
  var L = window.EscapeLib;
  var C = window.ESCAPE_CONFIG;
  var TEST = /[?&]test\b/i.test(location.search);

  // ------------------------------------------------------------------
  // Config checks (so a typo in puzzles.js gives a clear message)
  // ------------------------------------------------------------------
  function showFatal(title, lines) {
    var errs = (window.__loadErrors || []).map(function (e) {
      return "<li><code>" + esc(e.file || "?") + "</code> line " + esc(e.line) + ": " + esc(e.message) + "</li>";
    }).join("");
    app.innerHTML =
      '<section class="card error-card">' +
      "<h1>" + esc(title) + "</h1>" +
      "<ul>" + lines.map(function (l) { return "<li>" + l + "</li>"; }).join("") + "</ul>" +
      (errs ? "<p><b>The browser reported:</b></p><ul>" + errs + "</ul>" : "") +
      "<p>Fix it in <code>puzzles.js</code>, save, and reload this page.</p>" +
      "</section>";
  }

  function esc(s) {
    return L ? L.escapeHtml(s) : String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  if (!L) { showFatal("boring/lib.js didn't load", ["Make sure the <code>boring</code> folder (with lib.js, game.js and style.css inside) is next to index.html."]); return; }
  if (!C) {
    showFatal("puzzles.js has a problem", [
      "The page couldn't read <code>puzzles.js</code>. Usually this is a missing comma, a missing backtick (`), or an extra bracket.",
      "Check the line number below, and the line just before it."
    ]);
    return;
  }

  var problems = [];
  if (!C.gameId) problems.push("<code>gameId</code> is missing.");
  if (!Array.isArray(C.rooms) || C.rooms.length === 0) problems.push("<code>rooms</code> needs at least one room.");
  if (!C.door) problems.push("<code>door</code> (the final lock) is missing.");
  var seen = {};
  (C.rooms || []).concat(C.door ? [C.door] : []).forEach(function (r, i) {
    var label = r && r.name ? '"' + esc(r.name) + '"' : "room #" + (i + 1);
    if (!r || !r.id) { problems.push(label + " has no <code>id</code>."); return; }
    if (!/^[A-Za-z0-9_-]+$/.test(r.id)) problems.push(label + ": the id can only use letters, numbers, - and _.");
    if (seen[r.id]) problems.push("Two rooms share the id <code>" + esc(r.id) + "</code>. Each id must be different.");
    seen[r.id] = true;
    if (r.make != null && typeof r.make !== "function") problems.push(label + ": <code>make</code> has to be a function.");
    var a = r.answer;
    if (typeof r.make !== "function" && (a == null || a === "" || (Array.isArray(a) && a.length === 0))) problems.push(label + " has no <code>answer</code>.");
  });
  if (problems.length) { showFatal("puzzles.js needs a fix", problems); return; }

  var ROOMS = C.rooms;
  var DOOR = C.door;
  var ALL = ROOMS.concat([DOOR]);
  var COOLDOWN_MS = Math.max(0, Number(C.cooldownSeconds) || 0) * 1000;
  var LIMIT_MS = Math.max(1, Number(C.timeLimitMinutes) || 20) * 60000;
  var HINT_PENALTY_MS = Math.max(0, Number(C.hintPenaltySeconds) || 0) * 1000;
  var KEY = "cheeseEscape:" + C.gameId + (TEST ? ":test" : "");

  document.title = stripTags(C.title || "Escape Room");
  if (TEST) {
    document.getElementById("testBanner").hidden = false;
    // Remind organizers if any answers can still be read from the page source.
    var visible = ALL.filter(function (r) {
      if (typeof r.make === "function") return false; // worked out per group; nothing to hide
      return [].concat(r.answer).some(function (a) { return String(a).indexOf("h:") !== 0; });
    }).length;
    var warn = document.getElementById("answerWarning");
    if (warn && visible) warn.textContent = " " + visible + " answer" + (visible === 1 ? " is" : "s are") +
      " not hidden yet: run tools/hide-answers.html before uploading.";
  }

  function stripTags(s) { return String(s || "").replace(/<[^>]*>/g, ""); }

  // ------------------------------------------------------------------
  // Screen text: comes from screenText in puzzles.js. These defaults are
  // only used if a line there gets deleted by accident.
  // ------------------------------------------------------------------
  var DEFAULT_TEXT = {
    "roomsSolved": "Rooms solved: {solved}/{total}",
    "timeLeft": "Time left {time}",
    "overtime": "Overtime +{time}",
    "rulesLabel": "How it works",
    "groupNameLabel": "Group name",
    "groupNamePlaceholder": "e.g. The Graham Crackers",
    "membersLabel": "Everyone in your group (one name per line)",
    "membersPlaceholder": "First and last names",
    "startButton": "Start the clock and help Brandon C.",
    "needGroupName": "Please type a group name.",
    "needMembers": "Please type everyone's names so you get credit.",
    "mapTitle": "Brandon's floor plan",
    "mapSubtitle": "Pick any room. Solve all {total} to unlock the front doors.",
    "statusNotStarted": "Not started",
    "statusInProgress": "In progress",
    "statusSolved": "Solved · Clue: <b>{clue}</b>",
    "doorLockedOne": "Locked · solve 1 more room",
    "doorLockedMany": "Locked · solve {left} more rooms",
    "doorUnlocked": "Unlocked! Enter the exit code",
    "overtimeBanner": "The morning crew is pulling in! Time's up, but keep going: Brandon still needs out.",
    "backToMap": "Back to the map",
    "lockLabel": "The lock",
    "answerLabel": "Your answer",
    "answerPlaceholder": "Type your answer",
    "tryButton": "Try it",
    "cooldown": "Keypad locked for {seconds}s…",
    "unlocked": "Unlocked!",
    "clueFoundLabel": "Clue found",
    "nextToMap": "Back to the map",
    "nextToDoor": "Go to the front doors",
    "doorNotReady": "The front doors are locked tight. Brandon needs every clue first. Rooms left:",
    "stickyNotesLabel": "Brandon's sticky notes",
    "hintsLabel": "Hints",
    "hintShown": "<b>Hint {n}:</b> {text}",
    "hintReveal": "Reveal hint {n}",
    "hintPenalty": " (+{seconds}s to your time)",
    "hintLocked": "Hint {n} unlocks in {time}",
    "hintWaiting": "Hint {n} is ready. Reveal hint {prev} first.",
    "tableGroup": "Group",
    "tableMembers": "Members",
    "tableTime": "Time",
    "tableHints": "Hints used",
    "tablePenalty": " (+{seconds}s included)",
    "tableWrong": "Wrong guesses",
    "tableFinished": "Finished",
    "tableCode": "Code",
    "lastStep": "Last step:",
    "copyButton": "Copy results",
    "copyDone": "Copied! Paste it into your comment.",
    "copyFailed": "Couldn't copy. Type your time and code into the comment instead.",
    "resetTitle": "Reset this device?",
    "resetText": "This erases {group}'s progress on this device so a new group can start. If you just finished, take your screenshot first!",
    "resetThisGroup": "this group",
    "resetConfirm": "Type <b>RESET</b> to confirm",
    "resetButton": "Reset",
    "resetCancel": "Cancel"
  };
  function T(key, vars) {
    var src = C.screenText && C.screenText[key] != null ? C.screenText[key] : DEFAULT_TEXT[key];
    return String(src == null ? "" : src).replace(/\{(\w+)\}/g, function (m, k) {
      return vars && vars[k] != null ? vars[k] : m;
    });
  }
  function byId(id) { for (var i = 0; i < ALL.length; i++) if (ALL[i].id === id) return ALL[i]; return null; }

  // ------------------------------------------------------------------
  // Saved progress (survives refreshes; falls back to memory if blocked)
  // ------------------------------------------------------------------
  var memoryStore = null;
  function freshState() { return { v: 1, group: null, startedAt: null, finishedAt: null, rooms: {}, vars: {} }; }
  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { if (memoryStore) return JSON.parse(memoryStore); }
    return memoryStore ? JSON.parse(memoryStore) : freshState();
  }
  function save() {
    var raw = JSON.stringify(state);
    memoryStore = raw;
    try { window.localStorage.setItem(KEY, raw); } catch (e) { /* memory only */ }
  }
  function clearSave() {
    memoryStore = null;
    try { window.localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
  }

  var state = load();
  if (!state || typeof state !== "object" || !state.rooms) state = freshState();

  // ------------------------------------------------------------------
  // Each group's own numbers. A room with make() gets them once, when the
  // group starts (or the first time an older save needs them), and keeps
  // them through refreshes. {name} in that room's text is filled from them.
  // ------------------------------------------------------------------
  function randomInt(low, high) {
    low = Math.ceil(low); high = Math.floor(high);
    return low + Math.floor(Math.random() * (high - low + 1));
  }
  function varsFor(room) {
    if (typeof room.make !== "function") return null;
    if (!state.vars) state.vars = {};
    if (!state.vars[room.id]) {
      state.vars[room.id] = room.make(randomInt) || {};
      save();
    }
    return state.vars[room.id];
  }
  function fill(room, text) {
    var vars = varsFor(room);
    if (!vars || text == null) return text;
    return String(text).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
  }
  function expected(room) {
    var vars = varsFor(room);
    return vars ? String(vars.answer) : room.answer;
  }

  function rs(id) {
    if (!state.rooms[id]) state.rooms[id] = { openedAt: null, solvedAt: null, wrong: 0, cooldownUntil: 0, hintsRevealed: 0, lastMsg: "" };
    return state.rooms[id];
  }
  function solvedRooms() { return ROOMS.filter(function (r) { return rs(r.id).solvedAt; }); }
  function allRoomsSolved() { return solvedRooms().length === ROOMS.length; }
  function totalHints() { return ALL.reduce(function (n, r) { return n + (rs(r.id).hintsRevealed || 0); }, 0); }
  function totalWrong() { return ALL.reduce(function (n, r) { return n + (rs(r.id).wrong || 0); }, 0); }
  function elapsedMs() {
    if (!state.startedAt) return 0;
    var end = state.finishedAt || Date.now();
    return Math.max(0, end - state.startedAt) + totalHints() * HINT_PENALTY_MS;
  }

  // ------------------------------------------------------------------
  // Top bar + timer
  // ------------------------------------------------------------------
  var topbar = document.getElementById("topbar");

  function updateTopbar() {
    var playing = !!state.startedAt && !state.finishedAt;
    topbar.hidden = !playing;
    if (!playing) return;
    document.getElementById("topTitle").innerHTML = C.title || "";
    document.getElementById("topGroup").textContent = state.group ? state.group.name : "";
    document.getElementById("topProgress").innerHTML = T("roomsSolved", { solved: solvedRooms().length, total: ROOMS.length });
    var left = LIMIT_MS - elapsedMs();
    var t = document.getElementById("topTimer");
    if (left >= 0) {
      t.innerHTML = T("timeLeft", { time: L.formatTime(left) });
      t.classList.remove("overtime");
      t.classList.toggle("low", left < 3 * 60000);
    } else {
      t.innerHTML = T("overtime", { time: L.formatTime(-left) });
      t.classList.add("overtime");
    }
  }

  // ------------------------------------------------------------------
  // Router
  // ------------------------------------------------------------------
  var view = { name: "", roomId: null, hintSig: "" };

  function route() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    window.scrollTo(0, 0);
    if (h === "reset") return renderReset();
    if (!state.startedAt) return renderStart();
    if (state.finishedAt) return renderFinish();
    var m = h.match(/^room\/([A-Za-z0-9_-]+)$/);
    if (m && byId(m[1])) return renderRoom(byId(m[1]));
    return renderMap();
  }

  function go(hash) {
    if (location.hash === hash) route(); else location.hash = hash;
  }

  // ------------------------------------------------------------------
  // Start screen
  // ------------------------------------------------------------------
  function phoneHtml(extra) {
    var msgs = (C.intro && C.intro.texts ? C.intro.texts : []).map(function (t) {
      return '<div class="bubble">' + t + "</div>";
    });
    (extra || []).forEach(function (t) { msgs.push('<div class="bubble new">' + t + "</div>"); });
    return '<div class="phone"><div class="phone-head"><span class="dot"></span> ' + phoneName() + '</div>' +
      '<div class="phone-body">' + msgs.join("") + "</div></div>";
  }

  function renderStart() {
    view = { name: "start" };
    updateTopbar();
    var intro = C.intro || {};
    var rules = (intro.rules || []).map(function (r) { return "<li>" + r + "</li>"; }).join("");
    app.innerHTML =
      '<section class="hero">' +
      "<h1>" + (C.title || "") + "</h1>" +
      // The kicker rides along in the subtitle line instead of sitting above the title.
      ((C.kicker || C.subtitle) ? '<p class="hero-sub">' + [C.kicker, C.subtitle].filter(Boolean).join(" · ") + "</p>" : "") +
      "</section>" +
      '<div class="two-col">' +
      '<section class="card story"><p class="lede">' + (intro.story || "") + "</p>" +
      (rules ? '<h2 class="section-head">' + T("rulesLabel") + '</h2><ol class="rules">' + rules + "</ol>" : "") +
      "</section>" +
      "<aside>" + phoneHtml() + "</aside>" +
      "</div>" +
      '<section class="card start-form">' +
      '<form id="startForm" autocomplete="off">' +
      '<label for="groupName">' + T("groupNameLabel") + "</label>" +
      '<input id="groupName" name="groupName" maxlength="40" required placeholder="' + esc(stripTags(T("groupNamePlaceholder"))) + '">' +
      '<label for="members">' + T("membersLabel") + "</label>" +
      '<textarea id="members" rows="4" maxlength="300" placeholder="' + esc(stripTags(T("membersPlaceholder"))) + '"></textarea>' +
      '<p class="form-error" id="startError" role="alert"></p>' +
      '<button class="btn big" type="submit">' + T("startButton") + "</button>" +
      "</form></section>";
    scrollPhones();

    document.getElementById("startForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("groupName").value.trim();
      var members = document.getElementById("members").value.split(/[\n,]+/)
        .map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 8);
      if (!name) { document.getElementById("startError").innerHTML = T("needGroupName"); return; }
      if (members.length === 0) { document.getElementById("startError").innerHTML = T("needMembers"); return; }
      state = freshState();
      state.group = { name: name.slice(0, 40), members: members };
      state.startedAt = Date.now();
      ROOMS.forEach(varsFor);
      save();
      go("#map");
    });
  }

  // ------------------------------------------------------------------
  // Map
  // ------------------------------------------------------------------
  function renderMap() {
    view = { name: "map" };
    updateTopbar();
    var solved = solvedRooms().length;
    var over = LIMIT_MS - elapsedMs() < 0;

    var cards = ROOMS.map(function (r) {
      var s = rs(r.id);
      var status, cls;
      if (s.solvedAt) { status = T("statusSolved", { clue: esc(r.clue != null ? r.clue : "✓") }); cls = "solved"; }
      else if (s.openedAt) { status = T("statusInProgress"); cls = "progress"; }
      else { status = T("statusNotStarted"); cls = "new"; }
      return '<a class="room-card ' + cls + '" href="#room/' + esc(r.id) + '">' +
        '<span class="room-name">' + r.name + "</span>" +
        '<span class="room-status">' + status + "</span></a>";
    }).join("");

    var left = ROOMS.length - solved;
    var doorCard = allRoomsSolved()
      ? '<a class="room-card door unlocked" href="#room/' + esc(DOOR.id) + '"><span class="room-name">' + DOOR.name + '</span><span class="room-status">' + T("doorUnlocked") + "</span></a>"
      : '<div class="room-card door locked" aria-disabled="true"><span class="room-name">' + DOOR.name + '</span><span class="room-status">' + (left === 1 ? T("doorLockedOne") : T("doorLockedMany", { left: left })) + "</span></div>";

    var extra = ROOMS.filter(function (r) { return rs(r.id).solvedAt && r.solvedText; })
      .sort(function (a, b) { return rs(a.id).solvedAt - rs(b.id).solvedAt; })
      .map(function (r) { return fill(r, r.solvedText); });

    app.innerHTML =
      (over ? '<div class="notice warn">' + T("overtimeBanner") + "</div>" : "") +
      '<div class="two-col">' +
      "<section>" +
      '<h1 class="page-title">' + T("mapTitle") + "</h1>" +
      '<p class="muted">' + T("mapSubtitle", { total: ROOMS.length }) + "</p>" +
      '<div class="room-grid">' + cards + doorCard + "</div>" +
      "</section>" +
      "<aside>" +
      phoneHtml(extra) +
      "</aside></div>";
    scrollPhones();
  }

  function phoneName() { return (C.intro && C.intro.phoneName) || "Brandon C."; }

  // Keep the newest texts from Brandon in view.
  function scrollPhones() {
    var bodies = document.querySelectorAll(".phone-body");
    for (var i = 0; i < bodies.length; i++) bodies[i].scrollTop = bodies[i].scrollHeight;
  }

  // ------------------------------------------------------------------
  // A room
  // ------------------------------------------------------------------
  function renderRoom(room) {
    var isDoor = room === DOOR;
    view = { name: "room", roomId: room.id, hintSig: "" };
    updateTopbar();

    if (isDoor && !allRoomsSolved()) {
      var missing = ROOMS.filter(function (r) { return !rs(r.id).solvedAt; })
        .map(function (r) { return '<li><a href="#room/' + esc(r.id) + '">' + r.name + "</a></li>"; }).join("");
      app.innerHTML =
        '<a class="back" href="#map">' + T("backToMap") + "</a>" +
        '<h1 class="page-title">' + room.name + "</h1>" +
        '<section class="card"><p>' + T("doorNotReady") + "</p><ul>" + missing + "</ul></section>";
      return;
    }

    var s = rs(room.id);
    if (!s.openedAt) { s.openedAt = Date.now(); save(); }

    var cluesHtml = "";
    if (isDoor) {
      cluesHtml = '<section class="card clues"><h2 class="section-head">' + T("stickyNotesLabel") + '</h2><ul class="clue-list">' +
        ROOMS.map(function (r) { return "<li><span>" + r.name + '</span><b class="clue-val">' + esc(r.clue != null ? r.clue : "✓") + "</b></li>"; }).join("") +
        "</ul></section>";
    }

    app.innerHTML =
      '<a class="back" href="#map">' + T("backToMap") + "</a>" +
      '<h1 class="page-title">' + room.name + "</h1>" +
      '<section class="card story"><p class="lede">' + (fill(room, room.story) || "") + "</p>" +
      (room.image ? '<img class="room-img" src="' + esc(room.image) + '" alt="">' : "") +
      "</section>" +
      cluesHtml +
      '<section class="card problem" id="lockCard"></section>' +
      '<section class="card hints" id="hintsBox"></section>';

    renderLock(room);
    renderHints(room);
  }

  function renderLock(room) {
    var isDoor = room === DOOR;
    var s = rs(room.id);
    var box = document.getElementById("lockCard");
    if (!box) return;

    if (s.solvedAt) {
      var next = allRoomsSolved()
        ? '<a class="btn big" href="#room/' + esc(DOOR.id) + '">' + T("nextToDoor") + "</a>"
        : '<a class="btn big" href="#map">' + T("nextToMap") + "</a>";
      box.innerHTML =
        '<h2 class="section-head">' + T("lockLabel") + '</h2><div class="problem-text">' + (fill(room, room.problem) || "") + "</div>" +
        '<div class="solved-panel"><div class="solved-head">' + T("unlocked") + "</div>" +
        (room.solvedText ? phoneLine(fill(room, room.solvedText)) : "") +
        (!isDoor && room.clueText ? '<p class="clue-found"><b>' + T("clueFoundLabel") + ":</b> " + fill(room, room.clueText) + "</p>" : "") +
        next + "</div>";
      var hb = document.getElementById("hintsBox");
      if (hb) hb.hidden = true;
      return;
    }

    box.innerHTML =
      '<h2 class="section-head">' + T("lockLabel") + '</h2><div class="problem-text">' + (fill(room, room.problem) || "") + "</div>" +
      '<form id="answerForm" class="answer-form" autocomplete="off">' +
      '<label for="answerInput">' + (fill(room, room.answerLabel) || T("answerLabel")) + "</label>" +
      '<div class="answer-row"><input id="answerInput" type="text" spellcheck="false" autocapitalize="off" placeholder="' + esc(stripTags(T("answerPlaceholder"))) + '">' +
      '<button class="btn" id="answerBtn" type="submit">' + T("tryButton") + "</button></div>" +
      '<p class="feedback" id="feedback" role="status">' + (s.lastMsg ? esc(s.lastMsg) : "") + "</p>" +
      '<p class="cooldown" id="cooldown"></p>' +
      (TEST ? '<button type="button" class="btn ghost" id="skipBtn">Skip (test mode)</button>' : "") +
      "</form>";

    document.getElementById("answerForm").addEventListener("submit", function (e) {
      e.preventDefault();
      if (Date.now() < s.cooldownUntil) return;
      var input = document.getElementById("answerInput");
      var val = input.value;
      if (!L.normalize(val)) return;
      if (L.isCorrect(C.gameId, room.id, val, expected(room))) {
        solve(room);
      } else {
        s.wrong = (s.wrong || 0) + 1;
        s.cooldownUntil = Date.now() + COOLDOWN_MS;
        var msgs = C.wrongMessages && C.wrongMessages.length ? C.wrongMessages : ["Not quite. Try again."];
        s.lastMsg = msgs[Math.floor(Math.random() * msgs.length)];
        save();
        var fb = document.getElementById("feedback");
        fb.textContent = s.lastMsg;
        fb.classList.remove("shake"); void fb.offsetWidth; fb.classList.add("shake");
        input.select();
        tickRoom();
      }
    });
    if (TEST) document.getElementById("skipBtn").addEventListener("click", function () { solve(room); });
    tickRoom();
    var inp = document.getElementById("answerInput");
    if (inp && !inp.disabled) inp.focus({ preventScroll: true });
  }

  function phoneLine(text) {
    return '<div class="phone mini"><div class="phone-head"><span class="dot"></span> ' + phoneName() + '</div><div class="phone-body"><div class="bubble new">' + text + "</div></div></div>";
  }

  function solve(room) {
    var s = rs(room.id);
    if (s.solvedAt) return;
    s.solvedAt = Date.now();
    s.lastMsg = "";
    if (room === DOOR) {
      state.finishedAt = s.solvedAt;
      save();
      go("#finish");
      return;
    }
    save();
    updateTopbar();
    renderLock(room);
  }

  // ------------------------------------------------------------------
  // Hints
  // ------------------------------------------------------------------
  function hintStates(room) {
    var s = rs(room.id);
    var now = Date.now();
    return (room.hints || []).map(function (h, i) {
      var unlockAt = (s.openedAt || now) + (Number(h.after) || 0) * 60000;
      if (i < s.hintsRevealed) return { st: "shown", i: i };
      if (now >= unlockAt) return { st: i === s.hintsRevealed ? "ready" : "waiting", i: i };
      return { st: "locked", i: i, ms: unlockAt - now };
    });
  }

  function renderHints(room) {
    var box = document.getElementById("hintsBox");
    if (!box) return;
    var s = rs(room.id);
    if (s.solvedAt || !(room.hints && room.hints.length)) { box.hidden = true; return; }
    box.hidden = false;
    var states = hintStates(room);
    view.hintSig = states.map(function (h) { return h.st; }).join(",");
    var penalty = HINT_PENALTY_MS ? T("hintPenalty", { seconds: Math.round(HINT_PENALTY_MS / 1000) }) : "";
    box.innerHTML = '<h2 class="section-head">' + T("hintsLabel") + "</h2>" + states.map(function (h) {
      var n = h.i + 1;
      if (h.st === "shown") return '<div class="hint shown">' + T("hintShown", { n: n, text: fill(room, room.hints[h.i].text) }) + "</div>";
      if (h.st === "ready") return '<div class="hint ready"><button class="btn ghost" data-reveal="' + h.i + '">' + T("hintReveal", { n: n }) + penalty + "</button></div>";
      if (h.st === "waiting") return '<div class="hint locked">' + T("hintWaiting", { n: n, prev: h.i }) + "</div>";
      return '<div class="hint locked">' + T("hintLocked", { n: n, time: '<span data-hint-ms="' + h.i + '">' + L.formatTime(h.ms + 999) + "</span>" }) + "</div>";
    }).join("");
    var btn = box.querySelector("[data-reveal]");
    if (btn) btn.addEventListener("click", function () {
      s.hintsRevealed = (s.hintsRevealed || 0) + 1;
      save();
      renderHints(room);
      updateTopbar();
    });
  }

  function tickRoom() {
    if (view.name !== "room") return;
    var room = byId(view.roomId);
    if (!room) return;
    var s = rs(room.id);
    if (s.solvedAt) return;

    // keypad cooldown
    var input = document.getElementById("answerInput");
    var btn = document.getElementById("answerBtn");
    var cd = document.getElementById("cooldown");
    if (input && btn && cd) {
      var wait = s.cooldownUntil - Date.now();
      if (wait > 0) {
        input.disabled = true; btn.disabled = true;
        cd.innerHTML = T("cooldown", { seconds: Math.ceil(wait / 1000) });
      } else if (input.disabled) {
        input.disabled = false; btn.disabled = false; cd.textContent = "";
        input.focus({ preventScroll: true });
      }
    }

    // hint timers
    var states = hintStates(room);
    var sig = states.map(function (h) { return h.st; }).join(",");
    if (sig !== view.hintSig) { renderHints(room); return; }
    states.forEach(function (h) {
      if (h.st !== "locked") return;
      var el = document.querySelector('[data-hint-ms="' + h.i + '"]');
      if (el) el.textContent = L.formatTime(h.ms + 999);
    });
  }

  // ------------------------------------------------------------------
  // Finish screen (the one groups screenshot)
  // ------------------------------------------------------------------
  function renderFinish() {
    view = { name: "finish" };
    updateTopbar();
    var f = C.finish || {};
    var ms = elapsedMs();
    var secs = Math.floor(ms / 1000);
    var code = TEST ? "TEST" : L.finishCode(C.gameId, state.group ? state.group.name : "", secs);
    var g = state.group || { name: "", members: [] };
    var fmtClock = function (t) {
      try { return new Date(t).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit" }); }
      catch (e) { return new Date(t).toString(); }
    };

    app.innerHTML =
      '<section class="finish' + (TEST ? " test" : "") + '">' +
      (TEST ? '<div class="test-stamp">TEST MODE · DOES NOT COUNT</div>' : "") +
      '<div class="finish-banner">' +
      '<h1>' + (f.heading || "YOU FINISHED!") + "</h1>" +
      '<p class="finish-sub">' + (f.text || "") + "</p>" +
      '<div class="finish-who">' +
      '<div class="who-row"><span class="who-label">' + T("tableGroup") + '</span><span class="who-group">' + esc(g.name) + "</span></div>" +
      '<div class="who-row"><span class="who-label">' + T("tableMembers") + '</span><span class="who-members">' + g.members.map(esc).join(", ") + "</span></div>" +
      "</div></div>" +
      '<div class="finish-row">' +
      '<table class="finish-table">' +
      "<tr><th>" + T("tableTime") + '</th><td class="finish-time">' + L.formatTime(ms) + "</td></tr>" +
      "<tr><th>" + T("tableHints") + "</th><td>" + totalHints() + (HINT_PENALTY_MS && totalHints() ? T("tablePenalty", { seconds: Math.round(totalHints() * HINT_PENALTY_MS / 1000) }) : "") + "</td></tr>" +
      "<tr><th>" + T("tableWrong") + "</th><td>" + totalWrong() + "</td></tr>" +
      "<tr><th>" + T("tableFinished") + "</th><td>" + esc(fmtClock(state.finishedAt)) + "</td></tr>" +
      "<tr><th>" + T("tableCode") + '</th><td class="finish-code">' + esc(code) + "</td></tr>" +
      "</table>" +
      '<div class="finish-side">' +
      (DOOR.solvedText ? phoneLine(DOOR.solvedText) : "") +
      '<div class="submit-box"><b>' + T("lastStep") + "</b> " + (f.submitText || "") +
      '<div class="copy-row"><button class="btn" type="button" id="copyResults">' + T("copyButton") + "</button>" +
      '<span class="copy-status" id="copyStatus" role="status"></span></div>' +
      (f.screenshotHow ? '<div class="keys"><span>' + f.screenshotHow + "</span></div>" : "") + "</div>" +
      "</div></div>" +
      "</section>";

    // Everything in the table as plain text, ready to paste into a comment.
    var penalty = HINT_PENALTY_MS && totalHints() ? stripTags(T("tablePenalty", { seconds: Math.round(totalHints() * HINT_PENALTY_MS / 1000) })) : "";
    var results = [
      stripTags(C.title || "") + (TEST ? " (TEST, doesn't count)" : ""),
      stripTags(T("tableGroup")) + ": " + g.name,
      stripTags(T("tableMembers")) + ": " + g.members.join(", "),
      stripTags(T("tableTime")) + ": " + L.formatTime(ms),
      stripTags(T("tableHints")) + ": " + totalHints() + penalty,
      stripTags(T("tableWrong")) + ": " + totalWrong(),
      stripTags(T("tableFinished")) + ": " + fmtClock(state.finishedAt),
      stripTags(T("tableCode")) + ": " + code
    ].join("\n");

    document.getElementById("copyResults").addEventListener("click", function () {
      var status = document.getElementById("copyStatus");
      function done(ok) { status.innerHTML = ok ? T("copyDone") : T("copyFailed"); }
      function fallback() {
        // Older Chromebooks, or a page opened without https: select a hidden copy instead.
        var box = document.createElement("textarea");
        box.value = results;
        box.setAttribute("readonly", "");
        box.style.position = "fixed"; box.style.opacity = "0";
        document.body.appendChild(box);
        box.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
        document.body.removeChild(box);
        done(ok);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(results).then(function () { done(true); }, fallback);
      } else {
        fallback();
      }
    });
  }

  // ------------------------------------------------------------------
  // Reset (for the next group on the same device)
  // ------------------------------------------------------------------
  function renderReset() {
    view = { name: "reset" };
    topbar.hidden = true;
    var back = state.startedAt ? (state.finishedAt ? "#finish" : "#map") : "#";
    app.innerHTML =
      '<section class="card reset-card"><h1>' + T("resetTitle") + "</h1>" +
      "<p>" + T("resetText", { group: state.group ? "<b>" + esc(state.group.name) + "</b>" : T("resetThisGroup") }) + "</p>" +
      '<form id="resetForm" autocomplete="off"><label for="resetWord">' + T("resetConfirm") + "</label>" +
      '<div class="answer-row"><input id="resetWord" type="text" autocapitalize="characters"><button class="btn danger" type="submit">' + T("resetButton") + "</button></div></form>" +
      '<p><a href="' + back + '">' + T("resetCancel") + "</a></p></section>";
    document.getElementById("resetForm").addEventListener("submit", function (e) {
      e.preventDefault();
      if (document.getElementById("resetWord").value.trim().toUpperCase() !== "RESET") return;
      clearSave();
      state = freshState();
      history.replaceState(null, "", location.pathname + location.search);
      route();
    });
  }

  // ------------------------------------------------------------------
  // Go!
  // ------------------------------------------------------------------
  window.addEventListener("hashchange", route);
  setInterval(function () {
    if (state.startedAt && !state.finishedAt) updateTopbar();
    tickRoom();
  }, 500);
  route();
})();
