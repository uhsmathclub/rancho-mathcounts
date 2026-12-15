/* Rancho MATHCOUNTS — student check-in.
   Step 1 is a gate: the student ID field does not exist until the day code
   is accepted, so a wrong code learns nothing. All copy lives in #strings.

   One script for every front end, chosen by what the page provides:
     window.MC_BUNDLE    the public page reads the encrypted file "Build
                         GitHub" published, and sends check-ins to Turso
     google.script.run   the Apps Script fallback calls the script directly
     window.MC_ENDPOINT  the old public page posted JSON to the script
   build.py copies this file into apps-script/Hello.html, so the copies
   can't drift apart. Needs form.js loaded first. */
(function () {
  "use strict";

  var ENDPOINT = window.MC_ENDPOINT || "";
  var BUNDLE_URL = window.MC_BUNDLE || "";
  /* Crockford base-32, plus U: the generator never draws a U, but a coach
     may write a themed code into the sheet by hand. */
  var TYPABLE = "0123456789ABCDEFGHJKMNPQRSTUVWXYZ";
  var ID_KEY = "mc-student-id";

  var gate = document.getElementById("gate");
  var checkin = document.getElementById("checkin");
  var result = document.getElementById("result");
  var strings = document.getElementById("strings");
  var codeBoxes = [].slice.call(document.querySelectorAll("#code-boxes input"));
  var idGroup = document.getElementById("id-boxes");
  var idBoxes = [].slice.call(idGroup.querySelectorAll("input"));

  /* ---------- copy ---------- */

  function show(slot, key) {
    var source = strings.querySelector('[data-key="' + key + '"]');
    slot.replaceChildren(source ? source.cloneNode(true) : document.createTextNode(""));
    // "Checking you in..." shares the slot but is not a failure.
    slot.className = key === "loading" ? "error error--busy" : "error";
  }

  function clear(slot) {
    slot.replaceChildren();
    slot.className = "error";
  }

  /* ---------- digit groups ---------- */

  function normalizeCode(ch) {
    ch = ch.toUpperCase();
    if (ch === "I" || ch === "L") return "1";
    if (ch === "O") return "0";
    return TYPABLE.indexOf(ch) > -1 ? ch : "";
  }

  function normalizeDigit(ch) {
    return ch >= "0" && ch <= "9" ? ch : "";
  }

  function readValue(boxes) {
    return boxes.map(function (box) { return box.value; }).join("");
  }

  function fill(boxes, text, normalize) {
    var cleaned = "";
    for (var i = 0; i < text.length && cleaned.length < boxes.length; i++) {
      if (text.charAt(i) === "-") continue;
      cleaned += normalize(text.charAt(i));
    }
    boxes.forEach(function (box, index) { box.value = cleaned.charAt(index) || ""; });
    return cleaned;
  }

  function wire(boxes, normalize) {
    boxes.forEach(function (box, index) {
      box.addEventListener("input", function () {
        var raw = box.value;
        box.value = normalize(raw.charAt(raw.length - 1) || "");
        if (box.value && index < boxes.length - 1) boxes[index + 1].focus();
      });

      box.addEventListener("keydown", function (event) {
        if (event.key === "Backspace" && !box.value && index > 0) {
          event.preventDefault();
          boxes[index - 1].value = "";
          boxes[index - 1].focus();
        } else if (event.key === "ArrowLeft" && index > 0) {
          event.preventDefault();
          boxes[index - 1].focus();
        } else if (event.key === "ArrowRight" && index < boxes.length - 1) {
          event.preventDefault();
          boxes[index + 1].focus();
        }
      });

      box.addEventListener("paste", function (event) {
        event.preventDefault();
        var text = (event.clipboardData || window.clipboardData).getData("text");
        var filled = fill(boxes, text, normalize);
        boxes[Math.min(filled.length, boxes.length - 1)].focus();
      });

      box.addEventListener("focus", function () { box.select(); });
    });
  }

  wire(codeBoxes, normalizeCode);
  wire(idBoxes, normalizeDigit);
  codeBoxes[0].focus(); // the fallback's sandboxed frame ignores autofocus

  /* ---------- the published check-in (window.MC_BUNDLE) ----------
     Same scheme as "Fast check-in" in Code.gs: a day key from the link key
     and the code opens the announcement; a key from the day key and a
     student ID opens that student's record. Only HMAC-SHA256, which both
     ends have built in. */

  var LINK_STORE = "mc-link-key";
  var utf8 = new TextEncoder();

  /* The key arrives once in the bit.ly link, is remembered on this device,
     and is taken out of the address bar so it isn't shared by accident. */
  function readLinkKey() {
    var found = /(?:^|[#&?])key=([A-Za-z0-9_-]+)/.exec(location.hash.slice(1) + "&" + location.search.slice(1));
    if (found) {
      try { localStorage.setItem(LINK_STORE, found[1]); } catch (e) {}
      var search = location.search.replace(/([?&])key=[^&]*&?/, "$1").replace(/[?&]$/, "");
      try { history.replaceState(null, "", location.pathname + search); } catch (e) {}
      return found[1];
    }
    try { return localStorage.getItem(LINK_STORE) || ""; } catch (e) { return ""; }
  }
  var linkKey = BUNDLE_URL ? readLinkKey() : "";

  function fromB64(text) {
    var s = String(text).replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function toB64url(bytes) {
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function join(a, b) {
    var out = new Uint8Array(a.length + b.length);
    out.set(a, 0);
    out.set(b, a.length);
    return out;
  }

  function be32(n) {
    return new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
  }

  function hmac(key, data) {
    return crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
      .then(function (k) { return crypto.subtle.sign("HMAC", k, data); })
      .then(function (sig) { return new Uint8Array(sig); });
  }

  function pbkdf2(password, salt, iterations) {
    return crypto.subtle.importKey("raw", password, "PBKDF2", false, ["deriveBits"])
      .then(function (k) {
        return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: salt, iterations: iterations }, k, 256);
      })
      .then(function (bits) { return new Uint8Array(bits); });
  }

  function keysFrom(secret) {
    return Promise.all(["enc", "mac", "tag"].map(function (label) { return hmac(secret, utf8.encode(label)); }))
      .then(function (k) { return { enc: k[0], mac: k[1], tag: toB64url(k[2].slice(0, 16)) }; });
  }

  /* Check the seal, then undo the keystream. null if the key is wrong. */
  function unseal(keys, box) {
    var nonce = fromB64(box.n), data = fromB64(box.c), tag = fromB64(box.t);
    return hmac(keys.mac, join(nonce, data)).then(function (expected) {
      var diff = expected.length ^ tag.length;
      for (var i = 0; i < expected.length; i++) diff |= expected[i] ^ (tag[i] | 0);
      if (diff) return null;
      var blocks = [];
      for (var b = 0; b * 32 < data.length; b++) blocks.push(hmac(keys.enc, join(nonce, be32(b))));
      return Promise.all(blocks).then(function (streams) {
        var out = new Uint8Array(data.length);
        for (var j = 0; j < data.length; j++) out[j] = data[j] ^ streams[j >> 5][j & 31];
        return JSON.parse(new TextDecoder().decode(out));
      });
    });
  }

  var bundle = null, day = null, records = {};

  function loadBundle() {
    if (!bundle) {
      bundle = fetch(BUNDLE_URL + "?v=" + Date.now(), { cache: "no-store" }).then(function (response) {
        if (response.status === 404) return null;
        if (!response.ok) throw new Error("bundle " + response.status);
        return response.json();
      });
      bundle.catch(function () { bundle = null; });
    }
    return bundle;
  }

  function staticGate(code) {
    if (!linkKey) return Promise.resolve({ ok: false, error: "no-key" });
    return loadBundle().then(function (file) {
      if (!file) return { ok: false, error: "closed" };
      return pbkdf2(utf8.encode(linkKey + ":" + code), fromB64(file.salt), file.iterations)
        .then(function (dayKey) {
          return keysFrom(dayKey).then(function (keys) { return unseal(keys, file.gate); })
            .then(function (gateData) {
              if (!gateData) return { ok: false, error: "code" };
              if (gateData.expires && Date.now() > gateData.expires) return { ok: false, error: "closed" };
              day = { key: dayKey, gate: gateData, file: file };
              records = {};
              return { ok: true, announcement: gateData.announcement, fields: gateData.fields };
            });
        });
    });
  }

  /* This student's record, or null if the ID isn't on today's list. */
  function studentRecord(id) {
    if (!records[id]) {
      records[id] = pbkdf2(day.key, utf8.encode("student:" + id), day.file.studentIterations)
        .then(keysFrom)
        .then(function (keys) {
          var box = day.file.students[keys.tag];
          return box ? unseal(keys, box) : null;
        });
    }
    return records[id];
  }

  /* One try, then one more after a short wait. Rejects if neither lands. */
  function sendToTurso(payload) {
    var turso = day.gate.turso;
    var body = JSON.stringify({ requests: [{
      type: "execute",
      stmt: {
        sql: "INSERT INTO checkins (build, student, sent, message, leaving, answers) VALUES (?, ?, ?, ?, ?, ?)",
        args: [
          { type: "text", value: String(day.gate.build) },
          { type: "text", value: payload.id },
          { type: "integer", value: String(Date.now()) },
          { type: "text", value: payload.message || "" },
          { type: "text", value: payload.leaving || "" },
          { type: "text", value: JSON.stringify(payload.answers || {}) }
        ]
      }
    }, { type: "close" }] });
    function attempt() {
      return fetch(turso.url.replace(/^libsql:\/\//, "https://") + "/v2/pipeline", {
        method: "POST",
        headers: { Authorization: "Bearer " + turso.token, "Content-Type": "application/json" },
        body: body
      }).then(function (response) { return response.json(); }).then(function (data) {
        if (!data.results || data.results[0].type !== "ok") throw new Error("not saved");
      });
    }
    return attempt().catch(function () {
      return new Promise(function (resolve) { setTimeout(resolve, 1500); }).then(attempt);
    });
  }

  function staticApi(payload) {
    if (payload.action === "gate") return staticGate(payload.code);
    if (!day) return Promise.resolve({ ok: false, error: "code" });
    if (payload.action === "fields") {
      return studentRecord(payload.id).then(function (record) {
        return { ok: true, fields: record ? record.fields || [] : [] };
      });
    }
    return studentRecord(payload.id).then(function (record) {
      if (!record) return { ok: false, error: "id" };
      // Show the result now; saving happens behind it.
      return { ok: true, name: record.name, message: record.message, saved: sendToTurso(payload) };
    });
  }

  /* ---------- transport ---------- */

  function api(payload) {
    if (BUNDLE_URL) return staticApi(payload);
    if (window.google && google.script && google.script.run) {
      return new Promise(function (resolve, reject) {
        google.script.run.withSuccessHandler(resolve).withFailureHandler(reject).api(payload);
      });
    }
    /* text/plain keeps this a simple request, so Apps Script never sees a
       CORS preflight it cannot answer. */
    return fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    }).then(function (response) { return response.json(); });
  }

  function busy(button, isBusy) {
    button.disabled = isBusy;
  }

  /* ---------- step 1 ---------- */

  var dayCode = "";
  var gateError = document.getElementById("gate-error");
  var gateSubmit = document.getElementById("gate-submit");

  gate.addEventListener("submit", function (event) {
    event.preventDefault();
    var code = readValue(codeBoxes);

    if (code.length < codeBoxes.length) {
      show(gateError, "code-short");
      return;
    }

    clear(gateError);
    busy(gateSubmit, true);

    api({ action: "gate", code: code }).then(function (data) {
      busy(gateSubmit, false);
      if (!data.ok) {
        if (data.error === "no-key") show(gateError, "no-key");
        else if (data.error === "closed") show(gateError, "closed");
        else show(gateError, "code-wrong");
        return;
      }
      dayCode = code;
      openCheckin(data.announcement || "", data.fields || []);
    }).catch(function () {
      busy(gateSubmit, false);
      show(gateError, "offline");
    });
  });

  /* ---------- step 2 ---------- */

  var checkinError = document.getElementById("checkin-error");
  var checkinSubmit = document.getElementById("checkin-submit");
  var savedHint = document.getElementById("saved-hint");
  var leaving = document.getElementById("leaving");
  var leavingTime = document.getElementById("leaving-time");
  var leavingWhen = document.getElementById("leaving-when");
  var form = null; // the questions in today's announcement

  leaving.addEventListener("change", function () {
    leavingWhen.hidden = !leaving.checked;
    leavingTime.required = leaving.checked;
    if (!leaving.checked) leavingTime.value = "";
    if (leaving.checked) leavingTime.focus();
  });

  document.getElementById("erase").addEventListener("click", function () {
    try { localStorage.removeItem(ID_KEY); } catch (e) {}
    fill(idBoxes, "", normalizeDigit);
    savedHint.hidden = true;
    idChanged();
    idBoxes[0].focus();
  });

  /* Questions with data-only appear once all nine digits are in, and only
     for the IDs they name. The server decides; the page never holds the
     list. One lookup per ID, however often it is retyped. */
  var lookups = {};
  var revealedFor = "";

  function lookup(id) {
    if (!form || !form.hasRestricted()) return Promise.resolve();
    if (!lookups[id]) {
      lookups[id] = api({ action: "fields", code: dayCode, id: id }).then(function (data) {
        return data && data.ok ? data.fields || [] : [];
      }, function () {
        delete lookups[id]; // try again next time
        return [];
      });
    }
    return lookups[id].then(function (fields) {
      if (readValue(idBoxes) !== id || revealedFor === id) return;
      form.reveal(fields);
      revealedFor = id;
    });
  }

  function idChanged() {
    if (!form || !form.hasRestricted()) return;
    var id = readValue(idBoxes);
    if (revealedFor && revealedFor !== id) {
      form.hideRestricted();
      revealedFor = "";
    }
    if (id.length === idBoxes.length) lookup(id);
  }

  ["input", "keydown", "paste"].forEach(function (type) {
    idGroup.addEventListener(type, function () { setTimeout(idChanged, 0); });
  });

  function openCheckin(announcementHtml, fields) {
    gate.hidden = true;
    checkin.hidden = false;

    var slot = document.getElementById("day-announcement");
    form = window.MCForm.render(slot, announcementHtml, fields);
    slot.hidden = !announcementHtml;

    var saved = "";
    try { saved = localStorage.getItem(ID_KEY) || ""; } catch (e) {}
    if (saved) {
      fill(idBoxes, saved, normalizeDigit);
      savedHint.hidden = false;
      idChanged();
    }

    document.getElementById("checkin-heading").focus();
  }

  /* Report the first unanswered or out-of-range question and go to it. */
  function questionsOk() {
    var problem = form.validate();
    if (!problem) return true;
    show(checkinError, problem.key);
    problem.element.focus();
    return false;
  }

  function serverError(error) {
    if (error === "code") show(checkinError, "code-wrong");
    else if (error === "id") show(checkinError, "id-unknown");
    else if (error === "answers") show(checkinError, "answer-server");
    else if (error === "busy") show(checkinError, "busy");
    else show(checkinError, "offline");
  }

  checkin.addEventListener("submit", function (event) {
    event.preventDefault();
    var id = readValue(idBoxes);

    if (id.length < idBoxes.length) {
      show(checkinError, "id-short");
      return;
    }

    if (leaving.checked && !leavingTime.value) {
      show(checkinError, "time-missing");
      leavingTime.focus();
      return;
    }

    if (!questionsOk()) return;

    show(checkinError, "loading");
    busy(checkinSubmit, true);

    // A data-only question may still be on its way for this ID; wait for
    // it, and check again if it brought a question that needs an answer.
    lookup(id).then(function () {
      if (!questionsOk()) {
        busy(checkinSubmit, false);
        return;
      }
      return api({
        action: "checkin",
        code: dayCode,
        id: id,
        message: document.getElementById("message").value,
        leaving: leaving.checked ? leavingTime.value : "",
        answers: form.answers()
      }).then(function (data) {
        busy(checkinSubmit, false);
        if (!data.ok) {
          serverError(data.error);
          return;
        }
        try { localStorage.setItem(ID_KEY, id); } catch (e) {}
        openResult(data.name || "", data.message || "");
        // The published check-in shows the result first and saves behind it.
        if (data.saved) {
          data.saved.catch(function () { show(document.getElementById("result-error"), "save-failed"); });
        }
      });
    }).catch(function () {
      busy(checkinSubmit, false);
      show(checkinError, "offline");
    });
  });

  /* ---------- step 3 ---------- */

  function openResult(name, personalHtml) {
    checkin.hidden = true;
    result.hidden = false;

    var heading = document.getElementById("result-heading");
    ["en", "zh", "ko"].forEach(function (lang) {
      var template = heading.getAttribute("data-template-" + lang) || "";
      heading.dataset[lang] = template.replace("{name}", name);
    });
    heading.textContent = heading.dataset[document.documentElement.dataset.lang || "en"];

    if (personalHtml) {
      document.getElementById("result-line").hidden = false;
      document.getElementById("personal-message").innerHTML = personalHtml;
    }

    heading.focus();
  }
})();
