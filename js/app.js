/* Estado, navegação e eventos. */
(function (g) {
  "use strict";
  var P = g.LDT;
  var KEY = "ldt-planejamento-2027-v1";
  var S = {}, CHECK = {};

  function clone(o) {
    var r = {};
    for (var k in o) r[k] = o[k];
    r.ov = JSON.parse(JSON.stringify(o.ov || {}));
    return r;
  }
  function load() {
    S = clone(P.DEFAULTS);
    CHECK = {};
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && p.S) for (var k in p.S) if (k in P.DEFAULTS) S[k] = p.S[k];
        if (p && p.C) CHECK = p.C;
      }
    } catch (e) { /* sem armazenamento: segue com os valores padrão */ }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ S: S, C: CHECK })); } catch (e) {} }
  function setPref(k, v) { try { localStorage.setItem("ldt-pref-" + k, v); } catch (e) {} }
  function getPref(k) { try { return localStorage.getItem("ldt-pref-" + k); } catch (e) { return null; } }

  function el(id) { return document.getElementById(id); }
  function put(id, html) { el("sec-" + id).innerHTML = html; }

  /* ---------- Navegação ---------- */
  function buildNav() {
    el("nav").innerHTML = P.SECTIONS.map(function (s) {
      return '<a href="#' + s.id + '" data-id="' + s.id + '" title="' + s.label + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + s.icon + '</svg><span>' + s.label + '</span></a>';
    }).join("");
  }
  function show() {
    var id = (location.hash || "").replace("#", "");
    var cur = P.SECTIONS.filter(function (s) { return s.id === id; })[0] || P.SECTIONS[0];
    P.SECTIONS.forEach(function (s) { el("sec-" + s.id).classList.toggle("on", s.id === cur.id); });
    var links = document.querySelectorAll("#nav a");
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute("data-id") === cur.id) links[i].setAttribute("aria-current", "page");
      else links[i].removeAttribute("aria-current");
    }
    el("topTitle").textContent = cur.label;
    el("main").scrollTop = 0;
    document.body.classList.remove("open");
    document.title = cur.label + " | Planejamento Financeiro 2027";
  }

  /* ---------- Renderização ---------- */
  function renderDebts() { put("dividas", P.views.debts(P.calc(S), S, CHECK)); }
  function renderAll(withSettings) {
    var c = P.calc(S);
    put("visao-geral", P.views.overview(c, S));
    put("fluxo-de-caixa", P.views.cashflow(c, S));
    put("objetivos", P.views.goals(c, S));
    put("veiculo", P.views.vehicle(c, S));
    put("casa", P.views.home(c, S));
    put("consolidado", P.views.consolidated(c, S));
    put("dividas", P.views.debts(c, S, CHECK));
    if (withSettings) put("configuracoes", P.views.settings(S));
    var live = el("live");
    if (live) live.innerHTML = P.views.live(c);
    el("topMeta").textContent = "Casamento: " + S.casamentoMes;
  }

  /* ---------- Eventos ---------- */
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    var k = t.getAttribute("data-k");
    if (k) {
      if (t.type === "text") S[k] = t.value;
      else if (t.type === "checkbox") S[k] = t.checked ? 1 : 0;
      else S[k] = t.value === "" ? 0 : parseFloat(t.value);
      save(); renderAll(false);
      return;
    }
    var m = t.getAttribute("data-m");
    if (m !== null && m !== undefined) {
      if (t.value === "") delete S.ov[m];
      else S.ov[m] = Math.max(0, parseFloat(t.value) || 0);
      save(); renderAll(false);
      var again = document.querySelector('[data-m="' + m + '"]');
      if (again) { again.focus(); try { again.setSelectionRange(again.value.length, again.value.length); } catch (x) {} }
    }
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t && t.getAttribute && t.getAttribute("data-chk")) {
      CHECK[t.getAttribute("data-chk")] = t.checked;
      save(); renderDebts();
    }
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button") : null;
    if (!b) return;
    if (b.id === "btnReset") { S = clone(P.DEFAULTS); save(); renderAll(true); }
    if (b.id === "btnClear") { CHECK = {}; save(); renderDebts(); }
    if (b.id === "btnResetMeses") { S.ov = {}; save(); renderAll(false); }
  });

  function mobile() { return window.matchMedia("(max-width:900px)").matches; }
  function toggleCollapse() {
    document.body.classList.toggle("collapsed");
    setPref("collapsed", document.body.classList.contains("collapsed") ? "1" : "0");
  }
  el("collapseBtn").addEventListener("click", toggleCollapse);
  el("menuBtn").addEventListener("click", function () {
    if (mobile()) document.body.classList.toggle("open"); else toggleCollapse();
  });
  el("scrim").addEventListener("click", function () { document.body.classList.remove("open"); });
  el("themeBtn").addEventListener("click", function () {
    var root = document.documentElement, cur = root.getAttribute("data-theme");
    var dark = cur === "dark" || (!cur && window.matchMedia("(prefers-color-scheme:dark)").matches);
    var next = dark ? "light" : "dark";
    root.setAttribute("data-theme", next);
    setPref("theme", next);
  });
  /* ---------- Relatório em PDF (impressão do navegador) ---------- */
  var printState = null;
  function restorePrint() {
    if (!printState) return;
    document.title = printState.title;
    if (printState.theme) document.documentElement.setAttribute("data-theme", printState.theme);
    else document.documentElement.removeAttribute("data-theme");
    el("report").innerHTML = "";
    printState = null;
  }
  function printReport() {
    var root = document.documentElement;
    printState = { title: document.title, theme: root.getAttribute("data-theme") };
    var d = new Date(), pad = function (v) { return (v < 10 ? "0" : "") + v; };
    el("report").innerHTML = P.views.report(P.calc(S), S, CHECK);
    root.setAttribute("data-theme", "light");
    document.title = "Planejamento-Financeiro-2027-" + d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    setTimeout(function () { window.print(); }, 80);
  }
  window.addEventListener("afterprint", restorePrint);
  el("pdfBtn").addEventListener("click", printReport);
  window.addEventListener("hashchange", show);

  /* ---------- Início ---------- */
  load();
  if (getPref("collapsed") === "1") document.body.classList.add("collapsed");
  var th = getPref("theme");
  if (th === "dark" || th === "light") document.documentElement.setAttribute("data-theme", th);
  buildNav();
  renderAll(true);
  show();
})(window);
