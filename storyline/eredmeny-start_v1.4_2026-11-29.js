// eredmeny-start v1.4 – 2026-11-29
// "1.19 Oklevél" dia: Execute JavaScript trigger, When: timeline starts, Object: this slide.
// v1.4: a küldés az oklevél-dián történik, ahol a Name és a "(Teszt: %Quiz2.ScorePercent% %)" szöveg is látszik.
// A név a teszt UTÁN kerül megadásra, ezért ez a script küldi el a nevet ÉS a már megszerzett százalékot.
// v1.3: a százalékot elsősorban a dián látható "Teszteredmény: NN%" szövegdobozból olvassa (a GetVar a Quiz2.* változókra null-t ad),
//       így amit a dián lát a hallgató, pontosan az kerül a dashboardra.
// v1.2: a százalék több forrásból olvasható (szazalek, Quiz2/Quiz1.ScorePercent, vagy pontokból számolva),
//       és a "dbg" mező megmutatja az n8n naplójában, mit látott a script (hibakereséshez).
(function () {
  var player = GetPlayer();
  var WEBHOOK = "https://castor81.app.n8n.cloud/webhook/eredmeny-rogzites";
  var QUIZZES = ["Quiz2", "Quiz1"];
  var dbg = { v: "start-1.4" };

  function raw(name) {
    try { var v = player.GetVar(name); return v === undefined ? "undef" : v; } catch (e) { return "err"; }
  }
  function num(v) {
    if (v === undefined || v === null || v === "" || v === "undef" || v === "err") { return null; }
    var n = Number(v);
    return isNaN(n) ? null : n;
  }
  function domPct() {
    var re = /Teszt:\s*(\d+(?:[.,]\d+)?)\s*%/i;
    var docs = [document];
    try { if (window.parent && window.parent.document && window.parent.document !== document) { docs.push(window.parent.document); } } catch (e) {}
    for (var d = 0; d < docs.length; d++) {
      try {
        var walker = docs[d].createTreeWalker(docs[d].body, NodeFilter.SHOW_TEXT, null, false);
        var acc = "", node;
        while ((node = walker.nextNode())) { acc += node.nodeValue; }
        var m = re.exec(acc.replace(/\s+/g, " "));
        if (m) { dbg.dom = m[0]; return Number(m[1].replace(",", ".")); }
        var els = docs[d].querySelectorAll("[aria-label]");
        for (var i = 0; i < els.length; i++) {
          var m2 = re.exec(els[i].getAttribute("aria-label") || "");
          if (m2) { dbg.dom = m2[0]; return Number(m2[1].replace(",", ".")); }
        }
      } catch (e2) { dbg.domErr = String(e2); }
    }
    dbg.dom = "nincs";
    return null;
  }
  function readPct() {
    var fromDom = domPct();
    if (fromDom !== null) { return fromDom; }
    var names = ["szazalek"];
    QUIZZES.forEach(function (q) { names.push(q + ".ScorePercent"); });
    for (var i = 0; i < names.length; i++) {
      var r = raw(names[i]);
      dbg[names[i]] = r;
      var n = num(r);
      if (n !== null) { return n; }
    }
    for (var j = 0; j < QUIZZES.length; j++) {
      var q = QUIZZES[j];
      var sp = num(raw(q + ".ScorePoints")), pp = num(raw(q + ".PassPoints")), pc = num(raw(q + ".PassPercent"));
      dbg[q + ".pts"] = [sp, pp, pc];
      if (sp !== null && pp !== null && pc !== null && pp > 0) {
        return Math.round(sp * pc / pp * 10) / 10;
      }
    }
    return null;
  }

  var szoveg = String(player.GetVar("Name") || "").trim();
  if (!szoveg) { return; }

  var rid = String(player.GetVar("rekordId") || "");
  if (!rid) {
    rid = (window.crypto && window.crypto.randomUUID)
      ? window.crypto.randomUUID()
      : "r-" + Date.now() + "-" + Math.random().toString(16).slice(2, 10);
    player.SetVar("rekordId", rid);
  }
  var tries = 0;
  function go() {
    var pct = readPct();
    if (pct === null && tries < 6) { tries++; setTimeout(go, 500); return; }
    dbg.pct = pct; dbg.tries = tries;
    send(pct);
  }

  function post(body, max, attempt, done) {
    function retryOrDone() {
      if (attempt < max) { setTimeout(function () { post(body, max, attempt + 1, done); }, 1200); }
      else if (done) { done(); }
    }
    fetch(WEBHOOK, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true
    }).then(function (r) {
      if (!r.ok) { retryOrDone(); } else if (done) { done(); }
    }).catch(retryOrDone);
  }

  function send(pct) {
    post({ action: "start", rid: rid, szoveg: szoveg, dbg: dbg }, 2, 1, function () {
      if (pct !== null && pct >= 0 && pct <= 100) {
        post({ action: "result", rid: rid, szoveg: szoveg, szazalek: pct, dbg: dbg }, 3, 1);
      }
    });
  }

  setTimeout(go, 600);
})();
