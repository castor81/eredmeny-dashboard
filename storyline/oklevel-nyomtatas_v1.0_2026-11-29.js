// oklevel-nyomtatas v1.0 – 2026-11-29
// "1.19 Oklevél" dia, nyomtató ikon (Icon 1): Execute JavaScript, When: user clicks.
// A régi "Print slide" triggert TÖRÖLNI kell (vagy ez legyen előtte, a Print slide pedig kikapcsolva).
// Az oklevelet a nyomtatási beállításoktól függetlenül A4 fekvő lapra, vízszintesen és függőlegesen
// középre igazítva, a nyomtatható területhez illesztve (nem lóg túl) nyomtatja.
(function () {
  var MARGIN = 0.96;                         // biztonsági tartalék a nyomtatók szélén (1 = teljes lap)
  var ASPECT_MIN = 1.5, ASPECT_MAX = 1.9;    // 16:9 (1.78) dia felismerése
  var A4W = 1122.5, A4H = 793.7;             // A4 fekvő, CSS px (tartalék számításhoz)
  var doc = document, hidden = [], ancestors = [], target = null, btn = null;

  function rectOf(el) { try { return el.getBoundingClientRect(); } catch (e) { return { width: 0, height: 0 }; } }

  // 1) a dia elemének megkeresése: az oklevél szövegétől felfelé az első 16:9 arányú elem
  function findSlide() {
    var walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT, null, false), node, start = null;
    while ((node = walker.nextNode())) {
      if (/tan.s.tja/i.test(node.nodeValue) || /Oklev.l/i.test(node.nodeValue)) { start = node.parentNode; break; }
    }
    var el = start, best = null;
    while (el && el !== doc.body && el !== doc.documentElement) {
      var r = rectOf(el);
      if (r.width > 300 && r.height > 150) {
        var a = r.width / r.height;
        if (a >= ASPECT_MIN && a <= ASPECT_MAX) { best = el; break; }
      }
      el = el.parentNode;
    }
    if (!best) {
      var c = doc.querySelector(".slide") || doc.getElementById("slide");
      if (c) { best = c; }
    }
    return best;
  }

  function cleanup() {
    hidden.forEach(function (e) { e.classList.remove("ed-hide"); });
    ancestors.forEach(function (e) { e.classList.remove("ed-anc"); });
    if (target) { target.classList.remove("ed-target"); }
    if (btn) { btn.classList.remove("ed-hide"); }
    hidden = []; ancestors = []; target = null; btn = null;
    var s = doc.getElementById("ed-print-css");
    if (s && s.parentNode) { s.parentNode.removeChild(s); }
    window.removeEventListener("afterprint", cleanup);
  }

  target = findSlide();
  if (!target) { window.print(); return; }   // nem találtuk meg a diát: sima nyomtatás

  var W = target.offsetWidth, H = target.offsetHeight;
  if (!W || !H) { var rr = rectOf(target); W = Math.round(rr.width); H = Math.round(rr.height); }

  // a nyomtató ikon kihagyása (ha ez fókuszban van, vagy a neve nyomtat/print)
  var act = doc.activeElement;
  if (act && act !== doc.body && target.contains(act) && act !== target) { btn = act; btn.classList.add("ed-hide"); }
  Array.prototype.forEach.call(target.querySelectorAll("[data-acc-text],[aria-label]"), function (e) {
    var t = (e.getAttribute("data-acc-text") || "") + " " + (e.getAttribute("aria-label") || "");
    if (/nyomtat|print/i.test(t)) { e.classList.add("ed-hide"); hidden.push(e); }
  });

  // 2) az útvonal (target -> body) megjelölése, a testvér elemek elrejtése
  var cur = target;
  while (cur && cur !== doc.body) {
    var parent = cur.parentNode;
    if (parent) {
      Array.prototype.forEach.call(parent.children, function (sib) {
        if (sib !== cur && !/^(SCRIPT|STYLE|LINK)$/i.test(sib.tagName)) { sib.classList.add("ed-hide"); hidden.push(sib); }
      });
    }
    if (cur !== target) { cur.classList.add("ed-anc"); ancestors.push(cur); }
    cur = parent;
  }
  target.classList.add("ed-target");

  var sA4 = Math.min(A4W / W, A4H / H) * MARGIN;
  var css = [
    "@page { size: A4 landscape; margin: 0; }",
    "@media print {",
    "  html, body { margin:0 !important; padding:0 !important; width:100% !important; height:100% !important; overflow:hidden !important; background:#fff !important; }",
    "  .ed-hide { display:none !important; }",
    "  .ed-anc { transform:none !important; filter:none !important; perspective:none !important; contain:none !important; will-change:auto !important; overflow:visible !important; position:static !important; }",
    "  .ed-target, .ed-target * { -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important; }",
    "  .ed-target { position:fixed !important; left:50% !important; top:50% !important; right:auto !important; bottom:auto !important; margin:0 !important;",
    "    width:" + W + "px !important; height:" + H + "px !important; transform-origin:50% 50% !important;",
    "    transform:translate(-50%,-50%) scale(" + sA4 + ") !important; }",
    "  @supports (scale: calc(1px / 1px)) {",
    "    .ed-target { transform:translate(-50%,-50%) scale(calc(min(100vw / " + W + "px, 100vh / " + H + "px) * " + MARGIN + ")) !important; }",
    "  }",
    "}"
  ].join("\n");
  var st = doc.createElement("style");
  st.id = "ed-print-css";
  st.appendChild(doc.createTextNode(css));
  doc.head.appendChild(st);

  window.addEventListener("afterprint", cleanup);
  setTimeout(function () { window.print(); }, 150);
})();
