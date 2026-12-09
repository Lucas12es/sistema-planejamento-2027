/* Utilitários de formatação. Namespace global: window.LDT */
(function (g) {
  "use strict";
  var P = (g.LDT = g.LDT || {});
  var BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

  P.n = function (v) {
    v = Number(v);
    return isFinite(v) ? v : 0;
  };
  P.brl = function (v) {
    return BRL.format(Math.round(v * 100) / 100);
  };
  P.pct = function (v) {
    return (Math.round(v * 10) / 10).toLocaleString("pt-BR") + "%";
  };
  P.esc = function (s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  };
  P.words = function (v) {
    var t = ["Zero", "Um", "Dois", "Três", "Quatro", "Cinco", "Seis", "Sete", "Oito", "Nove", "Dez", "Onze", "Doze"];
    return t[v] !== undefined ? t[v] : String(v);
  };
})(window);
