/* Telas. Cada função recebe os números calculados (c) e as premissas (S) e devolve HTML. */
(function (g) {
  "use strict";
  var P = (g.LDT = g.LDT || {});
  var n = P.n, brl = P.brl, pct = P.pct, esc = P.esc;
  var FULL = P.MONTHS_FULL;
  var V = (P.views = {});

  /* ---------- Componentes ---------- */
  function head(eyebrow, title, lead) {
    return '<header><p class="eyebrow">' + eyebrow + '</p><h1>' + title + '</h1>' + (lead ? '<p class="lead">' + lead + '</p>' : '') + '</header>';
  }
  function figures(list) {
    return '<div class="figures">' + list.map(function (f) {
      return '<div class="figure' + (f[3] ? ' accent' : '') + '"><span class="label">' + f[0] + '</span><span class="value">' + f[1] + '</span><span class="note">' + (f[2] || '') + '</span></div>';
    }).join("") + '</div>';
  }
  function rows(list) {
    return list.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="r">' + brl(r[1]) + '</td></tr>'; }).join("");
  }
  function tone(v) { return '<span class="' + (v < 0 ? 'neg' : 'pos') + '">' + brl(v) + '</span>'; }
  function quote(label, text) { return '<div class="quote"><p class="eyebrow">' + label + '</p><p>' + text + '</p></div>'; }
  var TINTS = ["var(--red)", "var(--tint-1)", "var(--tint-2)", "var(--tint-3)", "var(--tint-4)", "var(--tint-5)", "var(--tint-3)"];

  /* ---------- Visão geral ---------- */
  V.overview = function (c, S) {
    var h = head("Resumo", "Planejamento Financeiro 2027", "Casamento, casa, veículo e organização financeira da LDT.");
    h += figures([
      ["Objetivos de casamento, casa e lua de mel", brl(c.totalObj), "Meta mensal de " + brl(c.metaMensal) + " por " + c.N + " meses"],
      ["Desembolso inicial previsto do HR-V", brl(c.dinheiroInicial), "Entrada, revisão e reserva separada"],
      ["Custo mensal estimado de uso do carro", brl(c.usoTotal), "Combustível, seguro, impostos, manutenção e pneus"]
    ]);
    h += '<div class="block"><h2>Premissas</h2><p class="prose">Casamento em ' + esc(S.casamentoMes) + '. Acumulação de janeiro a ' + FULL[c.N - 1] + ' (' + c.N + ' meses). Meta comercial de ' + n(S.sitesMes) + ' sites vendidos por mês. Esta versão considera ' + brl(n(S.pneuPreco)) + ' para o jogo completo de pneus.</p></div>';
    h += '<div class="block"><h2>Resumo executivo</h2><div class="tbl-wrap"><table><thead><tr><th>Indicador</th><th class="r">Valor / premissa</th></tr></thead><tbody>'
      + '<tr><td>Meta comercial</td><td class="r">' + n(S.sitesMes) + ' sites/mês por ' + c.N + ' meses</td></tr>'
      + '<tr><td>Receita líquida por implantação</td><td class="r">' + brl(n(S.receitaImpl)) + '</td></tr>'
      + '<tr><td>Mensalidade líquida por cliente</td><td class="r">' + brl(n(S.mensalidade)) + '</td></tr>'
      + '<tr><td>Despesas mensais previstas da LDT</td><td class="r">' + brl(n(S.despLDT)) + '</td></tr>'
      + '<tr><td>Retirada pessoal mensal</td><td class="r">' + brl(n(S.retirada)) + ((c.retiradaPre || c.retiradaPos) ? '' : ' <span class="muted">(fora do cálculo)</span>') + '</td></tr>'
      + '<tr><td>Reserva mensal para dívidas</td><td class="r">' + brl(n(S.reservaDiv)) + ' por ' + c.N + ' meses</td></tr>'
      + '<tr><td>Casamento</td><td class="r">' + esc(S.casamentoMes) + '</td></tr>'
      + '</tbody></table></div></div>';
    h += '<div class="block"><h2>Projeção até dezembro</h2>' + figures([
      ["Receita líquida de janeiro a " + FULL[c.N - 1], brl(c.totRec), brl(c.totImpl) + " em implantações e " + brl(c.totMens) + " em mensalidades"],
      ["Sobra após o HR-V", brl(c.sobraAposHRV), "Sobra de " + brl(c.totSobra) + " menos " + brl(c.dinheiroInicial) + " do veículo"],
      ["Saldo projetado em dezembro", brl(c.saldoFinal), "Inclui " + FULL[c.N] + " a dezembro, já com o custo de casado", true],
      ["Custo mensal depois do casamento", brl(c.consFin), "Durante o financiamento. Depois: " + brl(c.consPos)]
    ]) + '</div>';
    h += quote("Conclusão", 'A meta para casamento, casa e lua de mel é ' + brl(c.totalObj) + '. O HR-V exige ' + brl(c.dinheiroInicial) + ' de desembolso inicial (entrada, revisão e reserva separada). O custo mensal combinado estimado é ' + brl(c.consFin) + ' durante o financiamento, incluindo casa, uso do carro com provisão para pneus, parcela do carro e consórcio.');
    return h;
  };

  /* ---------- Fluxo de caixa ---------- */
  function chart(c) {
    var W = 760, H = 300, L = 54, R = 10, T = 28, B = 30, iw = W - L - R, ih = H - T - B;
    var max = 0;
    c.fluxo.forEach(function (f) { if (f.rec > max) max = f.rec; });
    var step = 10000;
    while (max / step > 6) step *= 2;
    var top = Math.ceil(max / step) * step || step;
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Receita líquida por mês, separada em implantações e mensalidades">';
    for (var gv = 0; gv <= top; gv += step) {
      var y = T + ih - (gv / top) * ih;
      s += '<line class="gl" x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '"/><text x="' + (L - 10) + '" y="' + (y + 4) + '" text-anchor="end">' + (gv / 1000) + ' mil</text>';
    }
    var bw = iw / c.fluxo.length;
    if (c.N < 12) {
      var dx = L + c.N * bw;
      s += '<line x1="' + dx + '" x2="' + dx + '" y1="' + (T - 6) + '" y2="' + (T + ih) + '" stroke="var(--red)" stroke-dasharray="3 4"/><text x="' + (dx + 8) + '" y="' + (T + 4) + '" style="fill:var(--red);font-weight:500">Depois do casamento</text>';
    }
    c.fluxo.forEach(function (f, i) {
      var w = bw * 0.46, x = L + i * bw + (bw - w) / 2;
      var hi = (f.impl / top) * ih, hm = (f.mens / top) * ih;
      s += '<rect x="' + x + '" y="' + (T + ih - hi) + '" width="' + w + '" height="' + hi + '" fill="var(--tint-1)"/>';
      if (hm > 0) s += '<rect x="' + x + '" y="' + (T + ih - hi - hm) + '" width="' + w + '" height="' + hm + '" fill="var(--red)"/>';
      s += '<text class="val" x="' + (x + w / 2) + '" y="' + (T + ih - hi - hm - 7) + '" text-anchor="middle">' + (f.rec / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 0 }) + '</text>';
      s += '<text x="' + (x + w / 2) + '" y="' + (H - 9) + '" text-anchor="middle">' + f.mes + '</text>';
    });
    return s + '</svg>';
  }

  V.chart = chart;

  var DETAIL_ROWS = [
    ["obj", "Reserva para objetivos (casamento, casa, lua de mel)"],
    ["ldt", "Despesas da LDT"],
    ["ret", "Retirada pessoal"],
    ["div", "Reserva para dívidas"],
    ["casa", "Casa (aluguel, contas, mercado, limpeza)"],
    ["uso", "Uso do carro (combustível, seguro, impostos, manutenção, pneus)"],
    ["parc", "Parcela do HR-V"],
    ["cons", "Consórcio imobiliário"]
  ];

  V.cashflow = function (c, S) {
    var h = head("Seção 1", "Projeção de geração de caixa",
      "Cada implantação gera " + brl(n(S.receitaImpl)) + " líquidos. A mensalidade líquida de " + brl(n(S.mensalidade)) + " começa a entrar no mês seguinte à implantação. Edite os sites vendidos mês a mês na tabela. De " + FULL[c.N] + " a dezembro, o plano já desconta o custo de casado.");
    h += figures([
      ["Sobra de janeiro a " + FULL[c.N - 1], brl(c.totSobra), "Depois das reservas do plano"],
      ["Saída do HR-V", "−" + brl(c.dinheiroInicial), "Entrada, revisão e reserva de imprevistos"],
      ["Saldo projetado em dezembro", brl(c.saldoFinal), "Sobra após o HR-V mais " + FULL[c.N] + " a dezembro", true]
    ]);

    h += '<div class="block"><h2>Receita por mês</h2><div class="legend"><span><i style="background:var(--tint-1)"></i>Implantações</span><span><i style="background:var(--red)"></i>Mensalidades</span><span>Valores em R$ mil sobre cada barra</span></div>' + chart(c) + '</div>';

    h += '<div class="block"><div class="row-actions"><h2 style="flex:1;border:0;padding:0;margin:0">Tabela mensal</h2><button class="btn quiet" id="btnResetMeses" type="button">Usar ' + n(S.sitesMes) + ' sites em todos os meses</button></div>'
      + '<div class="tbl-wrap" style="margin-top:14px;border-top:1px solid var(--rule-strong)"><table><thead><tr><th>Mês</th><th class="r">Sites vendidos</th><th class="r">Implantações</th><th class="r">Mensalidades</th><th class="r">Receita total</th><th class="r">Saídas do mês</th><th class="r">Sobra do mês</th></tr></thead><tbody>';
    c.fluxo.forEach(function (f, i) {
      if (f.pos && i === c.N) h += '<tr class="phase"><td colspan="7">Depois do casamento (' + esc(S.casamentoMes) + '): saem a meta dos objetivos e a reserva de dívidas. Entram casa, carro, parcela e consórcio.</td></tr>';
      h += '<tr><td>' + f.mes + '</td><td class="r"><input class="cell' + (f.custom ? ' custom' : '') + '" type="number" min="0" step="1" inputmode="numeric" data-m="' + i + '" aria-label="Sites vendidos em ' + f.mes + '" value="' + f.sites + '"></td><td class="r">' + brl(f.impl) + '</td><td class="r">' + brl(f.mens) + '</td><td class="r">' + brl(f.rec) + '</td><td class="r">' + brl(f.saidas) + '</td><td class="r">' + tone(f.sobra) + '</td></tr>';
    });
    h += '</tbody></table></div>'
      + '<p class="note">Antes do casamento, as saídas são a reserva de ' + brl(c.metaMensal) + ' para objetivos, ' + brl(n(S.despLDT)) + ' da empresa' + (c.retiradaPre ? ', ' + brl(c.retiradaPre) + ' de retirada' : '') + ' e ' + brl(n(S.reservaDiv)) + ' para dívidas. A retirada pessoal de ' + brl(n(S.retirada)) + ' ' + ((c.retiradaPre || c.retiradaPos) ? 'está descontada só onde indicado em Configurações' : 'está fora do cálculo') + '. Depois do casamento, as saídas são ' + brl(n(S.despLDT)) + ' da empresa' + (c.retiradaPos ? ', ' + brl(c.retiradaPos) + ' de retirada' : '') + ' e ' + brl(c.custoPos) + ' de casa, carro, parcela do HR-V e consórcio. A parcela de ' + brl(n(S.valorParc)) + ' segue nesses meses; o financiamento tem ' + n(S.nParc) + ' parcelas.</p></div>';

    h += '<div class="block"><h2>Saídas de cada mês, item por item</h2><p class="note" style="margin-top:12px">Cada coluna é um mês. O traço indica que o item não é descontado naquele mês. Meses com asterisco são depois do casamento.</p>'
      + '<div class="tbl-wrap"><table><thead><tr><th>Saída</th>' + c.fluxo.map(function (f) { return '<th class="r">' + f.mes + (f.pos ? ' *' : '') + '</th>'; }).join("") + '</tr></thead><tbody>';
    DETAIL_ROWS.forEach(function (r) {
      var any = c.fluxo.some(function (f) { return f.d[r[0]] > 0; });
      if (!any) return;
      h += '<tr><td>' + r[1] + '</td>' + c.fluxo.map(function (f) { var v = f.d[r[0]]; return '<td class="r">' + (v > 0 ? brl(v) : '<span class="muted">—</span>') + '</td>'; }).join("") + '</tr>';
    });
    h += '<tr class="total"><td>Total de saídas</td>' + c.fluxo.map(function (f) { return '<td class="r">' + brl(f.saidas) + '</td>'; }).join("") + '</tr>'
      + '<tr class="sub"><td>Receita do mês</td>' + c.fluxo.map(function (f) { return '<td class="r">' + brl(f.rec) + '</td>'; }).join("") + '</tr>'
      + '<tr><td><strong>Sobra do mês</strong></td>' + c.fluxo.map(function (f) { return '<td class="r">' + tone(f.sobra) + '</td>'; }).join("") + '</tr>'
      + '</tbody></table></div></div>';

    h += '<div class="block"><h2>Do caixa projetado ao saldo final</h2><div class="tbl-wrap"><table><thead><tr><th>Etapa</th><th class="r">Valor</th></tr></thead><tbody>'
      + '<tr><td>Sobra acumulada de janeiro a ' + FULL[c.N - 1] + '</td><td class="r">' + brl(c.totSobra) + '</td></tr>'
      + '<tr><td>(−) Desembolso inicial do HR-V: entrada, revisão e reserva</td><td class="r neg">−' + brl(c.dinheiroInicial) + '</td></tr>'
      + '<tr><td><strong>Sobra acumulada após o HR-V</strong></td><td class="r"><strong>' + tone(c.sobraAposHRV) + '</strong></td></tr>'
      + '<tr><td>(+) Sobra de ' + FULL[c.N] + ' a dezembro, já descontado o custo de casado</td><td class="r">' + tone(c.totSobraPos) + '</td></tr>'
      + '<tr class="total"><td>Saldo projetado em dezembro</td><td class="r">' + brl(c.saldoFinal) + '</td></tr></tbody></table></div>'
      + '<p class="note">Condicionado às vendas e aos recebimentos projetados. Totais de janeiro a ' + FULL[c.N - 1] + ': ' + brl(c.totImpl) + ' em implantações mais ' + brl(c.totMens) + ' em mensalidades, somando ' + brl(c.totRec) + '.</p></div>';
    return h;
  };

  /* ---------- Objetivos ---------- */
  V.goals = function (c, S) {
    var h = head("Seção 2", "Objetivos até outubro de 2027", "Tudo o que precisa estar separado até o casamento, com a participação de cada item na meta.");
    h += figures([
      ["Total dos objetivos", brl(c.totalObj), c.objetivos.length + " itens"],
      ["Meta mensal", brl(c.metaMensal), "Por " + c.N + " meses", true],
      ["Meta operacional arredondada", brl(c.metaOper).replace(",00", "") + "/mês", "Para facilitar a rotina"]
    ]);
    h += '<div class="block"><h2>Objetivo e meta</h2><div class="tbl-wrap"><table><thead><tr><th>Objetivo</th><th class="r">Meta</th><th>Participação</th></tr></thead><tbody>';
    c.objetivos.forEach(function (o) {
      var p = c.totalObj > 0 ? o[1] / c.totalObj * 100 : 0;
      h += '<tr><td>' + o[0] + '</td><td class="r">' + brl(o[1]) + '</td><td><div class="share"><div class="bar"><i style="width:' + p + '%"></i></div><em>' + pct(p) + '</em></div></td></tr>';
    });
    h += '<tr class="total"><td>Total</td><td class="r">' + brl(c.totalObj) + '</td><td></td></tr></tbody></table></div>'
      + '<p class="note">Meta mensal: ' + brl(c.metaMensal) + ' por ' + c.N + ' meses. Meta operacional arredondada: ' + brl(c.metaOper).replace(",00", "") + '/mês.</p></div>';
    return h;
  };

  /* ---------- Veículo ---------- */
  V.vehicle = function (c, S) {
    var h = head("Seção 3", "HR-V Touring 2021: compra e financiamento", "Valores de compra, financiamento e o custo mensal para manter o carro.");
    h += '<p class="prose">' + esc(S.veiculo) + '. Preço anunciado ' + brl(n(S.preco)) + '. Rodagem prevista de ' + n(S.kmMes).toLocaleString("pt-BR") + ' km por mês (' + (n(S.kmMes) * 12).toLocaleString("pt-BR") + ' km por ano).</p>';
    h += figures([
      ["Dinheiro inicial a separar", brl(c.dinheiroInicial), "Entrada, revisão e reserva de imprevistos", true],
      ["Custo total do carro", brl(c.custoTotalCarro), "Entrada, parcelas e revisão"],
      ["Uso mensal", brl(c.usoTotal), "Com a parcela: " + brl(c.usoFin)]
    ]);
    h += '<div class="block"><div class="split"><div><h2 style="font:400 24px/1.2 var(--f-serif);padding-bottom:12px;border-bottom:1px solid var(--rule-strong)">Compra e financiamento</h2><div class="tbl-wrap"><table><tbody>'
      + '<tr><td>Preço anunciado</td><td class="r">' + brl(n(S.preco)) + '</td></tr>'
      + '<tr><td>Entrada</td><td class="r">' + brl(n(S.entrada)) + '</td></tr>'
      + '<tr><td>Revisão inicial</td><td class="r">' + brl(n(S.revisao)) + '</td></tr>'
      + '<tr><td>Saldo financiado</td><td class="r">' + brl(c.financiado) + '</td></tr>'
      + '<tr><td>Financiamento informado</td><td class="r">' + n(S.nParc) + ' × ' + brl(n(S.valorParc)) + '</td></tr>'
      + '<tr><td>Total das parcelas</td><td class="r">' + brl(c.totParcelas) + '</td></tr>'
      + '<tr><td>Custo total com entrada, parcelas e revisão</td><td class="r">' + brl(c.custoTotalCarro) + '</td></tr>'
      + '<tr><td>Reserva separada para imprevistos</td><td class="r">' + brl(n(S.imprevistos)) + '</td></tr>'
      + '<tr class="total"><td>Dinheiro inicial a separar</td><td class="r">' + brl(c.dinheiroInicial) + '</td></tr></tbody></table></div>'
      + '<p class="note">A reserva de ' + brl(n(S.imprevistos)) + ' é separada da verba de ' + brl(n(S.revisao)) + ' destinada à revisão.</p></div>'
      + '<div><h2 style="font:400 24px/1.2 var(--f-serif);padding-bottom:12px;border-bottom:1px solid var(--rule-strong)">Orçamento mensal de uso</h2><div class="tbl-wrap"><table><tbody>'
      + rows(c.uso) + '<tr class="total"><td>Total de uso do veículo</td><td class="r">' + brl(c.usoTotal) + '</td></tr></tbody></table></div></div></div></div>';
    h += '<div class="block"><h2>Pneus</h2><p class="prose">Jogo completo estimado em ' + brl(n(S.pneuPreco)) + ' (quatro unidades). Mantendo a hipótese de vida útil de referência de ' + n(S.pneuVida).toLocaleString("pt-BR") + ' km, com rodagem de ' + n(S.kmMes).toLocaleString("pt-BR") + ' km por mês, a provisão é de ' + brl(c.pneuMes) + ' por mês. A vida útil real varia conforme o pneu, alinhamento, calibragem, rodízio, vias e condução. Confirmar a medida e a especificação correta para o veículo.</p></div>';
    h += quote("Durante o financiamento", 'Somar ' + brl(n(S.valorParc)) + ' da parcela aos ' + brl(c.usoTotal) + ' de uso dá ' + brl(c.usoFin) + ' por mês. Após quitar, a provisão de uso permanece em ' + brl(c.usoTotal) + ' por mês.');
    return h;
  };

  /* ---------- Casa ---------- */
  V.home = function (c, S) {
    var h = head("Seção 4", "Orçamento mensal da casa após o casamento", "Estimativa das despesas domésticas fixas e do dia a dia.");
    h += figures([["Total estimado da casa", brl(c.casaTotal), "Por mês", true], ["Maior item", brl(n(S.aluguel)), "Aluguel"], ["Mercado e alimentação", brl(n(S.mercado)), "Por mês"]]);
    h += '<div class="block"><div class="split"><div><h2 style="font:400 24px/1.2 var(--f-serif);padding-bottom:12px;border-bottom:1px solid var(--rule-strong)">Despesas domésticas</h2><div class="tbl-wrap"><table><tbody>'
      + rows(c.casa) + '<tr class="total"><td>Total estimado da casa</td><td class="r">' + brl(c.casaTotal) + '</td></tr></tbody></table></div></div>'
      + '<div><h2 style="font:400 24px/1.2 var(--f-serif);padding-bottom:12px;border-bottom:1px solid var(--rule-strong)">Distribuição</h2>'
      + '<div class="meter" role="img" aria-label="Distribuição do orçamento da casa" style="margin-top:20px;height:22px">' + c.casa.map(function (r, i) {
        var p = c.casaTotal > 0 ? r[1] / c.casaTotal * 100 : 0;
        return '<span style="width:' + p + '%;background:' + TINTS[i % TINTS.length] + '" title="' + r[0] + '"></span>';
      }).join("") + '</div>'
      + '<div class="tbl-wrap" style="margin-top:14px"><table><tbody>' + c.casa.map(function (r, i) {
        var p = c.casaTotal > 0 ? r[1] / c.casaTotal * 100 : 0;
        return '<tr><td><span style="display:inline-block;width:10px;height:10px;margin-right:10px;background:' + TINTS[i % TINTS.length] + '"></span>' + r[0] + '</td><td class="r muted">' + pct(p) + '</td></tr>';
      }).join("") + '</tbody></table></div></div></div></div>';
    return h;
  };

  /* ---------- Consolidado ---------- */
  V.consolidated = function (c, S) {
    var h = head("Seção 5", "Custo mensal consolidado após o casamento", "Soma de casa, carro e consórcio, com e sem a parcela do financiamento.");
    h += figures([
      ["Total mensal com financiamento", brl(c.consFin), "Casa, carro, parcela e consórcio", true],
      ["Total mensal após financiamento", brl(c.consPos), "Sem a parcela do HR-V"],
      ["Diferença mensal", brl(c.consFin - c.consPos), "Liberada ao quitar o carro"]
    ]);
    h += '<div class="block"><h2>Comparativo</h2><div class="tbl-wrap"><table><thead><tr><th>Compromisso</th><th class="r">Com financiamento</th><th class="r">Após financiamento</th></tr></thead><tbody>'
      + '<tr><td>Casa (estimativa)</td><td class="r">' + brl(c.casaTotal) + '</td><td class="r">' + brl(c.casaTotal) + '</td></tr>'
      + '<tr><td>HR-V: uso, manutenção e pneus</td><td class="r">' + brl(c.usoTotal) + '</td><td class="r">' + brl(c.usoTotal) + '</td></tr>'
      + '<tr><td>Parcela do HR-V</td><td class="r">' + brl(n(S.valorParc)) + '</td><td class="r">R$ 0</td></tr>'
      + '<tr><td>Consórcio imobiliário</td><td class="r">' + brl(n(S.consorcio)) + '</td><td class="r">' + brl(n(S.consorcio)) + '</td></tr>'
      + '<tr class="total"><td>Total mensal</td><td class="r">' + brl(c.consFin) + '</td><td class="r">' + brl(c.consPos) + '</td></tr></tbody></table></div>'
      + '<p class="note">O consolidado não inclui gastos pessoais, saúde, lazer, vestuário, telefone, assinaturas, manutenção extraordinária da casa ou outras dívidas. Confirmar se a parcela do consórcio de ' + brl(n(S.consorcio)) + ' continuará ativa.</p></div>';
    var parts = [["Casa", c.casaTotal, "var(--red)"], ["Carro (uso)", c.usoTotal, "var(--tint-1)"], ["Parcela do HR-V", n(S.valorParc), "var(--tint-3)"], ["Consórcio", n(S.consorcio), "var(--tint-4)"]];
    function bar(total, skip) {
      return '<div class="meter" style="height:26px">' + parts.map(function (p, i) {
        if (skip && i === 2) return "";
        return '<span style="width:' + (total > 0 ? p[1] / total * 100 : 0) + '%;background:' + p[2] + '"></span>';
      }).join("") + '</div>';
    }
    h += '<div class="block"><h2>Composição</h2><div class="legend">' + parts.map(function (p) { return '<span><i style="background:' + p[2] + '"></i>' + p[0] + '</span>'; }).join("") + '</div>'
      + '<p class="note" style="margin:16px 0 4px">Com financiamento: ' + brl(c.consFin) + '</p>' + bar(c.consFin, false)
      + '<p class="note" style="margin:20px 0 4px">Após financiamento: ' + brl(c.consPos) + '</p>' + bar(c.consPos, true) + '</div>';
    return h;
  };

  /* ---------- Dívidas e atenção ---------- */
  V.debts = function (c, S, CHECK) {
    var cover = n(S.dividaRef) > 0 ? Math.min(100, c.reservaDivTotal / n(S.dividaRef) * 100) : 100;
    var h = head("Seção 6", "Dívidas, empresa e pontos de atenção", "O que precisa ser confirmado antes de assumir qualquer compromisso.");
    h += '<div class="block"><div class="split"><div><h2 style="font:400 24px/1.2 var(--f-serif);padding-bottom:12px;border-bottom:1px solid var(--rule-strong)">Dívidas</h2>'
      + '<p class="prose">A referência anterior de dívidas era de aproximadamente ' + brl(n(S.dividaRef)) + '. O plano separa ' + brl(n(S.reservaDiv)) + ' por mês durante ' + c.N + ' meses (' + brl(c.reservaDivTotal) + ') para quitação. Confirmar saldo, juros e condições de antecipação.</p>'
      + '<div class="progress"><span>Cobertura da reserva</span><div class="bar"><i style="width:' + cover + '%"></i></div><b class="tnum">' + pct(cover) + '</b></div></div>'
      + '<div><h2 style="font:400 24px/1.2 var(--f-serif);padding-bottom:12px;border-bottom:1px solid var(--rule-strong)">Empresa (LDT)</h2>'
      + '<p class="prose">A LDT tem orçamento previsto de ' + brl(n(S.despLDT)) + ' por mês e retirada pessoal de ' + brl(n(S.retirada)) + ' por mês. Conferir se o orçamento empresarial cobre contador, hospedagem, ferramentas, sistemas, tributos, taxas, suporte e marketing.</p>'
      + '<p class="prose">A compra do carro com recursos gerados pela empresa deve ser estruturada com o contador, definindo aquisição pela pessoa física ou jurídica e preservando o capital de giro.</p></div></div></div>';
    var done = P.CHECKLIST.filter(function (x, i) { return CHECK["c" + i]; }).length;
    h += '<div class="block"><h2>Antes de fechar o HR-V e o plano</h2><div class="progress" style="margin-top:14px"><span>' + done + ' de ' + P.CHECKLIST.length + ' confirmados</span><div class="bar"><i style="width:' + (done / P.CHECKLIST.length * 100) + '%"></i></div></div><ul class="checks">'
      + P.CHECKLIST.map(function (x, i) { return '<li><label><input type="checkbox" data-chk="c' + i + '"' + (CHECK["c" + i] ? ' checked' : '') + '><span>' + x + '</span></label></li>'; }).join("")
      + '</ul></div>';
    return h;
  };

  /* ---------- Configurações ---------- */
  V.settings = function (S) {
    var h = head("Ajustes", "Configurações", "Altere qualquer premissa. Todas as seções se recalculam na hora e o que você digita fica salvo neste navegador.");
    h += '<div class="cfg">';
    P.GROUPS.forEach(function (grp, gi) {
      h += '<details' + (gi === 0 ? ' open' : '') + '><summary>' + grp[0] + '</summary><div class="fields">';
      grp[1].forEach(function (f) {
        var key = f[0], lab = f[1], pre = f[2] || "", suf = f[3] || "", type = f[4] || "number";
        if (type === "check") {
          h += '<div class="field"><label class="check" for="f_' + key + '"><input id="f_' + key + '" data-k="' + key + '" type="checkbox"' + (n(S[key]) ? ' checked' : '') + '><span>' + lab + '</span></label><p class="hint">Desmarcado: a retirada fica fora do cálculo.</p></div>';
          return;
        }
        h += '<div class="field"><label class="lab" for="f_' + key + '">' + lab + '</label><div class="input">'
          + (pre ? '<span class="pre">' + pre + '</span>' : '')
          + '<input id="f_' + key + '" data-k="' + key + '" type="' + (type === "text" ? "text" : "number") + '" ' + (type === "text" ? '' : 'step="any" min="0" inputmode="decimal" ') + 'value="' + esc(S[key]) + '">'
          + (suf ? '<span class="suf">' + suf + '</span>' : '')
          + '</div></div>';
      });
      h += '</div></details>';
    });
    h += '</div><div class="cfg-actions"><button class="btn" id="btnReset" type="button">Restaurar valores do PDF</button><button class="btn quiet" id="btnClear" type="button">Limpar confirmações</button></div><div class="live" id="live" aria-live="polite"></div>';
    return h;
  };


  /* ---------- Relatório (impressão / PDF) ---------- */
  V.report = function (c, S, CHECK) {
    var now = new Date();
    var stamp = now.toLocaleDateString("pt-BR") + " às " + now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    function tbl(headers, body, cls) {
      return '<table class="rt ' + (cls || '') + '"><thead><tr>' + headers.map(function (h) { return '<th' + (h[1] ? ' class="r"' : '') + '>' + h[0] + '</th>'; }).join("") + '</tr></thead><tbody>' + body + '</tbody></table>';
    }
    function kv(list) { return list.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="r">' + r[1] + '</td></tr>'; }).join(""); }
    function sum(key) { return c.fluxo.reduce(function (a, f) { return a + f[key]; }, 0); }
    var tot = { impl: sum("impl"), mens: sum("mens"), rec: sum("rec"), saidas: sum("saidas"), sobra: sum("sobra") };

    var h = '<div class="rep-head"><div><span class="rep-brand">LDT Negócios &amp; Soluções</span><h1>Planejamento Financeiro 2027</h1><p>Relatório de casamento, casa, veículo e organização financeira</p></div><div class="rep-stamp">Gerado em<br><strong>' + stamp + '</strong></div></div>';

    h += '<div class="rep-figs">'
      + [["Objetivos até o casamento", brl(c.totalObj)], ["Desembolso inicial do HR-V", brl(c.dinheiroInicial)], ["Uso mensal do carro", brl(c.usoTotal)],
         ["Sobra após o HR-V", brl(c.sobraAposHRV)], ["Saldo projetado em dezembro", brl(c.saldoFinal)], ["Custo mensal de casado", brl(c.consFin)]]
        .map(function (f) { return '<div><span>' + f[0] + '</span><strong>' + f[1] + '</strong></div>'; }).join("")
      + '</div>';

    h += '<h2>Premissas</h2><div class="rep-cols">'
      + tbl([["Comercial e empresa"], ["", 1]], kv([
          ["Meta comercial", n(S.sitesMes) + " sites/mês (padrão)"],
          ["Meses de acumulação", c.N + " (janeiro a " + FULL[c.N - 1] + ")"],
          ["Receita líquida por implantação", brl(n(S.receitaImpl))],
          ["Mensalidade líquida por cliente", brl(n(S.mensalidade))],
          ["Despesas mensais da LDT", brl(n(S.despLDT))],
          ["Retirada pessoal mensal", brl(n(S.retirada)) + ((c.retiradaPre || c.retiradaPos) ? "" : " (fora do cálculo)")],
          ["Reserva mensal para dívidas", brl(n(S.reservaDiv)) + " por " + c.N + " meses"],
          ["Casamento", esc(S.casamentoMes)]]))
      + tbl([["Veículo"], ["", 1]], kv([
          ["Modelo", esc(S.veiculo)],
          ["Preço anunciado", brl(n(S.preco))],
          ["Entrada", brl(n(S.entrada))],
          ["Revisão inicial", brl(n(S.revisao))],
          ["Reserva para imprevistos", brl(n(S.imprevistos))],
          ["Financiamento", n(S.nParc) + " × " + brl(n(S.valorParc))],
          ["Rodagem prevista", n(S.kmMes).toLocaleString("pt-BR") + " km/mês"],
          ["Jogo de pneus", brl(n(S.pneuPreco)) + " (vida útil " + n(S.pneuVida).toLocaleString("pt-BR") + " km)"]]))
      + '</div>';

    h += '<div class="pb"></div><h2>1. Projeção de geração de caixa</h2>'
      + '<p class="rep-p">Cada implantação gera ' + brl(n(S.receitaImpl)) + ' líquidos. A mensalidade líquida de ' + brl(n(S.mensalidade)) + ' começa a entrar no mês seguinte à implantação. De ' + FULL[c.N] + ' a dezembro o plano desconta o custo de casado.</p>'
      + '<div class="rep-chart">' + chart(c) + '</div>'
      + tbl([["Mês"], ["Sites", 1], ["Implantações", 1], ["Mensalidades", 1], ["Receita total", 1], ["Saídas do mês", 1], ["Sobra do mês", 1]],
          c.fluxo.map(function (f, i) {
            return (f.pos && i === c.N ? '<tr class="phase"><td colspan="7">Depois do casamento (' + esc(S.casamentoMes) + ')</td></tr>' : '')
              + '<tr><td>' + f.mes + '</td><td class="r">' + f.sites + '</td><td class="r">' + brl(f.impl) + '</td><td class="r">' + brl(f.mens) + '</td><td class="r">' + brl(f.rec) + '</td><td class="r">' + brl(f.saidas) + '</td><td class="r">' + brl(f.sobra) + '</td></tr>';
          }).join("")
          + '<tr class="total"><td>Total do ano</td><td class="r">' + sum("sites") + '</td><td class="r">' + brl(tot.impl) + '</td><td class="r">' + brl(tot.mens) + '</td><td class="r">' + brl(tot.rec) + '</td><td class="r">' + brl(tot.saidas) + '</td><td class="r">' + brl(tot.sobra) + '</td></tr>');

    h += '<div class="pb"></div><h2>Saídas de cada mês, item por item</h2>'
      + tbl([["Saída"]].concat(c.fluxo.map(function (f) { return [f.mes + (f.pos ? " *" : ""), 1]; })),
          DETAIL_ROWS.filter(function (r) { return c.fluxo.some(function (f) { return f.d[r[0]] > 0; }); }).map(function (r) {
            return '<tr><td>' + r[1] + '</td>' + c.fluxo.map(function (f) { var v = f.d[r[0]]; return '<td class="r">' + (v > 0 ? brl(v) : '—') + '</td>'; }).join("") + '</tr>';
          }).join("")
          + '<tr class="total"><td>Total de saídas</td>' + c.fluxo.map(function (f) { return '<td class="r">' + brl(f.saidas) + '</td>'; }).join("") + '</tr>'
          + '<tr><td>Receita do mês</td>' + c.fluxo.map(function (f) { return '<td class="r">' + brl(f.rec) + '</td>'; }).join("") + '</tr>'
          + '<tr><td><strong>Sobra do mês</strong></td>' + c.fluxo.map(function (f) { return '<td class="r"><strong>' + brl(f.sobra) + '</strong></td>'; }).join("") + '</tr>', "dense")
      + '<p class="rep-note">* Meses depois do casamento. A retirada pessoal ' + ((c.retiradaPre || c.retiradaPos) ? 'está descontada conforme as configurações.' : 'está fora do cálculo.') + '</p>'
      + '<h3>Do caixa projetado ao saldo final</h3>'
      + tbl([["Etapa"], ["Valor", 1]], kv([
          ["Sobra acumulada de janeiro a " + FULL[c.N - 1], brl(c.totSobra)],
          ["(−) Desembolso inicial do HR-V: entrada, revisão e reserva", "−" + brl(c.dinheiroInicial)],
          ["Sobra acumulada após o HR-V", brl(c.sobraAposHRV)],
          ["(+) Sobra de " + FULL[c.N] + " a dezembro, com o custo de casado", brl(c.totSobraPos)],
          ["<strong>Saldo projetado em dezembro</strong>", "<strong>" + brl(c.saldoFinal) + "</strong>"]]));

    h += '<div class="pb"></div><h2>2. Objetivos até outubro de 2027</h2>'
      + tbl([["Objetivo"], ["Meta", 1], ["Participação", 1]],
          c.objetivos.map(function (o) { return '<tr><td>' + o[0] + '</td><td class="r">' + brl(o[1]) + '</td><td class="r">' + pct(c.totalObj > 0 ? o[1] / c.totalObj * 100 : 0) + '</td></tr>'; }).join("")
          + '<tr class="total"><td>Total</td><td class="r">' + brl(c.totalObj) + '</td><td class="r">100%</td></tr>')
      + '<p class="rep-note">Meta mensal: ' + brl(c.metaMensal) + ' por ' + c.N + ' meses. Meta operacional arredondada: ' + brl(c.metaOper).replace(",00", "") + '/mês.</p>';

    h += '<h2>3. HR-V Touring 2021: compra e financiamento</h2><div class="rep-cols">'
      + tbl([["Compra / financiamento"], ["Valor", 1]], kv([
          ["Preço anunciado", brl(n(S.preco))], ["Entrada", brl(n(S.entrada))], ["Revisão inicial", brl(n(S.revisao))],
          ["Saldo financiado", brl(c.financiado)], ["Financiamento informado", n(S.nParc) + " × " + brl(n(S.valorParc))],
          ["Total das parcelas", brl(c.totParcelas)], ["Custo total com entrada, parcelas e revisão", brl(c.custoTotalCarro)],
          ["Reserva separada para imprevistos", brl(n(S.imprevistos))], ["<strong>Dinheiro inicial a separar</strong>", "<strong>" + brl(c.dinheiroInicial) + "</strong>"]]))
      + tbl([["Orçamento mensal de uso"], ["Provisão mensal", 1]], rows(c.uso) + '<tr class="total"><td>Total de uso do veículo</td><td class="r">' + brl(c.usoTotal) + '</td></tr>')
      + '</div><p class="rep-note">Pneus: jogo de ' + brl(n(S.pneuPreco)) + ' com vida útil de referência de ' + n(S.pneuVida).toLocaleString("pt-BR") + ' km, provisão de ' + brl(c.pneuMes) + '/mês. A vida útil real varia conforme pneu, alinhamento, calibragem, rodízio, vias e condução. Durante o financiamento, o custo do carro é de ' + brl(c.usoFin) + '/mês; depois de quitar, ' + brl(c.usoTotal) + '/mês.</p>';

    h += '<div class="pb"></div><h2>4. Orçamento mensal da casa após o casamento</h2>'
      + tbl([["Despesa doméstica"], ["Estimativa mensal", 1]], rows(c.casa) + '<tr class="total"><td>Total estimado da casa</td><td class="r">' + brl(c.casaTotal) + '</td></tr>');

    h += '<h2>5. Custo mensal consolidado após o casamento</h2>'
      + tbl([["Compromisso"], ["Com financiamento", 1], ["Após financiamento", 1]],
          '<tr><td>Casa (estimativa)</td><td class="r">' + brl(c.casaTotal) + '</td><td class="r">' + brl(c.casaTotal) + '</td></tr>'
          + '<tr><td>HR-V: uso, manutenção e pneus</td><td class="r">' + brl(c.usoTotal) + '</td><td class="r">' + brl(c.usoTotal) + '</td></tr>'
          + '<tr><td>Parcela do HR-V</td><td class="r">' + brl(n(S.valorParc)) + '</td><td class="r">R$ 0</td></tr>'
          + '<tr><td>Consórcio imobiliário</td><td class="r">' + brl(n(S.consorcio)) + '</td><td class="r">' + brl(n(S.consorcio)) + '</td></tr>'
          + '<tr class="total"><td>Total mensal</td><td class="r">' + brl(c.consFin) + '</td><td class="r">' + brl(c.consPos) + '</td></tr>')
      + '<p class="rep-note">Não inclui gastos pessoais, saúde, lazer, vestuário, telefone, assinaturas, manutenção extraordinária da casa ou outras dívidas. Confirmar se a parcela do consórcio de ' + brl(n(S.consorcio)) + ' continuará ativa.</p>';

    h += '<div class="pb"></div><h2>6. Dívidas, empresa e pontos de atenção</h2>'
      + '<p class="rep-p"><strong>Dívidas.</strong> A referência anterior era de aproximadamente ' + brl(n(S.dividaRef)) + '. O plano separa ' + brl(n(S.reservaDiv)) + ' por mês durante ' + c.N + ' meses (' + brl(c.reservaDivTotal) + ') para quitação. Confirmar saldo, juros e condições de antecipação.</p>'
      + '<p class="rep-p"><strong>Empresa.</strong> A LDT tem orçamento previsto de ' + brl(n(S.despLDT)) + ' por mês e retirada pessoal de ' + brl(n(S.retirada)) + ' por mês. Conferir se o orçamento cobre contador, hospedagem, ferramentas, sistemas, tributos, taxas, suporte e marketing. A compra do carro com recursos da empresa deve ser estruturada com o contador, definindo aquisição pela pessoa física ou jurídica e preservando o capital de giro.</p>'
      + '<h3>Confirmações antes de fechar o HR-V e o plano</h3>'
      + tbl([["Item"], ["Situação", 1]], P.CHECKLIST.map(function (x, i) { return '<tr><td>' + x + '</td><td class="r">' + (CHECK["c" + i] ? 'Confirmado' : 'Pendente') + '</td></tr>'; }).join(""))
      + '<p class="rep-note">Valores estimados e premissas devem ser confirmados antes de assumir compromissos financeiros.</p>';
    return h;
  };

  V.live = function (c) {
    return '<div>Objetivos<b>' + brl(c.totalObj) + '</b></div><div>Meta mensal<b>' + brl(c.metaMensal) + '</b></div><div>Desembolso HR-V<b>' + brl(c.dinheiroInicial) + '</b></div><div>Custo mensal<b>' + brl(c.consFin) + '</b></div><div>Sobra após o HR-V<b>' + brl(c.sobraAposHRV) + '</b></div><div>Saldo em dezembro<b>' + brl(c.saldoFinal) + '</b></div>';
  };
})(window);
