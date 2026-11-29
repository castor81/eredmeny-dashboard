// szazalek-masolas v1.1 – 2026-11-29
// 1.17 "Teszt eredmény" dia, alap réteg: Execute JavaScript, "When the timeline starts" (this slide),
// a "Submit results" trigger ALATT. A kvíz százalékát a saját "szazalek" változóba másolja.
// Ha nem olvasható, a "szazalek" változóba "NA:..." diagnosztika kerül (az n8n dbg mezőjében látszik).
(function () {
  var p = GetPlayer();
  function num(v) {
    if (v === undefined || v === null || v === "") { return null; }
    var n = Number(v);
    return isNaN(n) ? null : n;
  }
  function get(n) { try { return p.GetVar(n); } catch (e) { return "err"; } }
  var names = ["Quiz2.ScorePercent", "Quiz1.ScorePercent", "Results.ScorePercent"];
  var pct = null, seen = [];
  for (var i = 0; i < names.length; i++) {
    var v = get(names[i]);
    seen.push(names[i] + "=" + v);
    if (pct === null) { pct = num(v); }
  }
  if (pct === null) {
    var sp = num(get("Quiz2.ScorePoints")), pp = num(get("Quiz2.PassPoints")), pc = num(get("Quiz2.PassPercent"));
    seen.push("pts=" + sp + "/" + pp + "/" + pc);
    if (sp !== null && pp !== null && pc !== null && pp > 0) { pct = Math.round(sp * pc / pp * 10) / 10; }
  }
  p.SetVar("szazalek", pct === null ? "NA:" + seen.join("|") : String(pct));
})();
