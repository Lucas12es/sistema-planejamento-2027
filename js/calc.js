/* Motor de cálculo. Função pura: recebe as premissas (S) e devolve todos os números. */
(function (g) {
  "use strict";
  var P = (g.LDT = g.LDT || {});
  var n = P.n;

  P.calc = function (S) {
    var c = {};
    var N = Math.max(1, Math.min(11, Math.round(n(S.meses))));
    c.N = N;
    c.nPos = 12 - N;

    // Objetivos
    c.aluguelObj = n(S.aluguelMeses) * n(S.aluguel);
    c.objetivos = [
      ["Casamento + móveis + estrutura inicial", n(S.oCasamento)],
      ["Alianças", n(S.oAliancas)],
      ["Itens complementares e utensílios", n(S.oCompl)],
      ["Reserva de emergência", n(S.oEmerg)],
      [P.words(n(S.aluguelMeses)) + " meses de aluguel (" + P.brl(n(S.aluguel)) + ")", c.aluguelObj],
      ["Uma parcela do consórcio", n(S.consorcio)],
      ["Chalé em Santa Catarina", n(S.oChale)],
      ["Viagem de carro", n(S.oViagem)]
    ];
    c.totalObj = c.objetivos.reduce(function (a, o) { return a + o[1]; }, 0);
    c.metaMensal = c.totalObj / N;
    c.metaOper = Math.ceil(c.metaMensal / 10) * 10;

    // Veículo
    c.financiado = Math.max(0, n(S.preco) - n(S.entrada));
    c.totParcelas = n(S.nParc) * n(S.valorParc);
    c.custoTotalCarro = n(S.entrada) + c.totParcelas + n(S.revisao);
    c.dinheiroInicial = n(S.entrada) + n(S.revisao) + n(S.imprevistos);
    c.pneuMes = n(S.pneuVida) > 0 ? n(S.pneuPreco) / (n(S.pneuVida) / Math.max(1, n(S.kmMes))) : 0;
    c.uso = [
      ["Combustível", n(S.combustivel)],
      ["Seguro", n(S.seguro)],
      ["IPVA", n(S.ipva)],
      ["Licenciamento", n(S.licenc)],
      ["Manutenção preventiva", n(S.manut)],
      ["Reserva para pneus: jogo de " + P.brl(n(S.pneuPreco)), c.pneuMes],
      ["Margem para alinhamento, balanceamento e imprevistos correntes", n(S.margem)]
    ];
    c.usoTotal = c.uso.reduce(function (a, o) { return a + o[1]; }, 0);
    c.usoFin = c.usoTotal + n(S.valorParc);

    // Casa
    c.casa = [
      ["Aluguel", n(S.aluguel)], ["Gás", n(S.gas)], ["Energia elétrica", n(S.energia)],
      ["Água", n(S.agua)], ["Internet", n(S.internet)], ["Mercado / alimentação", n(S.mercado)],
      ["Limpeza e higiene", n(S.limpeza)]
    ];
    c.casaTotal = c.casa.reduce(function (a, o) { return a + o[1]; }, 0);

    // Consolidado
    c.consFin = c.casaTotal + c.usoTotal + n(S.valorParc) + n(S.consorcio);
    c.consPos = c.casaTotal + c.usoTotal + n(S.consorcio);
    c.custoPos = c.consFin;

    // Fluxo de caixa mês a mês (12 meses)
    c.retiradaPre = n(S.descRetPre) ? n(S.retirada) : 0;
    c.retiradaPos = n(S.descRetPos) ? n(S.retirada) : 0;
    c.fluxo = [];
    c.totImpl = 0; c.totMens = 0; c.totSobra = 0; c.totSobraPos = 0;
    var vendidos = 0;
    for (var i = 0; i < 12; i++) {
      var ov = S.ov && S.ov[i];
      var sites = ov !== undefined && ov !== null ? n(ov) : n(S.sitesMes);
      var impl = sites * n(S.receitaImpl);
      var mens = vendidos * n(S.mensalidade);
      vendidos += sites;
      var rec = impl + mens;
      var pos = i >= N, d, saidas;
      if (!pos) {
        d = { obj: c.metaMensal, ldt: n(S.despLDT), ret: c.retiradaPre, div: n(S.reservaDiv), casa: 0, uso: 0, parc: 0, cons: 0 };
        c.totImpl += impl; c.totMens += mens;
      } else {
        d = { obj: 0, ldt: n(S.despLDT), ret: c.retiradaPos, div: 0, casa: c.casaTotal, uso: c.usoTotal, parc: n(S.valorParc), cons: n(S.consorcio) };
      }
      saidas = d.obj + d.ldt + d.ret + d.div + d.casa + d.uso + d.parc + d.cons;
      var sobra = rec - saidas;
      if (pos) c.totSobraPos += sobra; else c.totSobra += sobra;
      c.fluxo.push({
        mes: P.MONTHS[i], sites: sites, custom: ov !== undefined && ov !== null,
        pos: pos, d: d, impl: impl, mens: mens, rec: rec, saidas: saidas, sobra: sobra
      });
    }
    c.totRec = c.totImpl + c.totMens;
    c.reservaDivTotal = n(S.reservaDiv) * N;
    c.sobraAposHRV = c.totSobra - c.dinheiroInicial;
    c.saldoFinal = c.sobraAposHRV + c.totSobraPos;
    return c;
  };
})(window);
