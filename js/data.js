/* Premissas padrão (extraídas do relatório em PDF), seções, campos de configuração e checklist. */
(function (g) {
  "use strict";
  var P = (g.LDT = g.LDT || {});

  P.DEFAULTS = {
    // Comercial
    sitesMes: 15, meses: 9, receitaImpl: 1701.03, mensalidade: 250,
    // Empresa, retirada e dívidas
    despLDT: 4000, retirada: 5000, reservaDiv: 2000, dividaRef: 15000,
    descRetPre: 0, descRetPos: 0,
    // Objetivos
    casamentoMes: "Outubro de 2027",
    oCasamento: 50000, oAliancas: 3000, oCompl: 10000, oEmerg: 12000,
    aluguelMeses: 3, oChale: 5500, oViagem: 2000,
    // Casa e consórcio
    aluguel: 3500, gas: 120, energia: 250, agua: 120, internet: 120, mercado: 1600, limpeza: 250,
    consorcio: 2822.5,
    // Veículo
    veiculo: "Honda HR-V Touring 2021, flex, automático, branco, 122.000 km",
    preco: 124900, entrada: 100000, revisao: 7500, imprevistos: 4500,
    nParc: 12, valorParc: 3019.34, kmMes: 2000,
    combustivel: 1180, seguro: 400, ipva: 195, licenc: 10, manut: 450,
    pneuPreco: 3000, pneuVida: 40000, margem: 215,
    // Vendas por mês que diferem do padrão: { indiceDoMes: sites }
    ov: {}
  };

  P.MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  P.MONTHS_FULL = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

  P.SECTIONS = [
    { id: "visao-geral", label: "Visão geral", icon: '<path d="M4 13h6V4H4zM14 20h6v-9h-6zM14 8h6V4h-6zM4 20h6v-3H4z"/>' },
    { id: "fluxo-de-caixa", label: "Fluxo de caixa", icon: '<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>' },
    { id: "objetivos", label: "Objetivos até outubro", icon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>' },
    { id: "veiculo", label: "HR-V Touring 2021", icon: '<path d="M5 16l1.5-5.5A2 2 0 018.4 9h7.2a2 2 0 011.9 1.5L19 16M3 16h18v3H3zM7 19v1.5M17 19v1.5"/>' },
    { id: "casa", label: "Orçamento da casa", icon: '<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/>' },
    { id: "consolidado", label: "Custo consolidado", icon: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>' },
    { id: "dividas", label: "Dívidas e atenção", icon: '<path d="M12 3l10 18H2zM12 10v5M12 18h.01"/>' },
    { id: "configuracoes", label: "Configurações", icon: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>' }
  ];

  // [chave, rótulo, prefixo, sufixo, tipo]
  P.GROUPS = [
    ["Comercial (LDT)", [
      ["sitesMes", "Sites vendidos por mês (padrão)", "", "sites"],
      ["meses", "Meses de acumulação (1 a 11)", "", "meses"],
      ["receitaImpl", "Receita líquida por implantação", "R$"],
      ["mensalidade", "Mensalidade líquida por cliente", "R$"]
    ]],
    ["Empresa, retirada e dívidas", [
      ["despLDT", "Despesas mensais da LDT", "R$"],
      ["retirada", "Retirada pessoal mensal", "R$"],
      ["descRetPre", "Descontar a retirada de janeiro até o casamento", "", "", "check"],
      ["descRetPos", "Descontar a retirada depois do casamento", "", "", "check"],
      ["reservaDiv", "Reserva mensal para dívidas", "R$"],
      ["dividaRef", "Referência de dívidas", "R$"]
    ]],
    ["Objetivos até o casamento", [
      ["casamentoMes", "Mês do casamento", "", "", "text"],
      ["oCasamento", "Casamento + móveis + estrutura inicial", "R$"],
      ["oAliancas", "Alianças", "R$"],
      ["oCompl", "Itens complementares e utensílios", "R$"],
      ["oEmerg", "Reserva de emergência", "R$"],
      ["aluguelMeses", "Meses de aluguel reservados", "", "meses"],
      ["oChale", "Chalé em Santa Catarina", "R$"],
      ["oViagem", "Viagem de carro", "R$"]
    ]],
    ["Casa e consórcio", [
      ["aluguel", "Aluguel", "R$"], ["gas", "Gás", "R$"], ["energia", "Energia elétrica", "R$"],
      ["agua", "Água", "R$"], ["internet", "Internet", "R$"], ["mercado", "Mercado / alimentação", "R$"],
      ["limpeza", "Limpeza e higiene", "R$"], ["consorcio", "Parcela do consórcio imobiliário", "R$"]
    ]],
    ["HR-V: compra e financiamento", [
      ["veiculo", "Descrição do veículo", "", "", "text"],
      ["preco", "Preço anunciado", "R$"], ["entrada", "Entrada", "R$"], ["revisao", "Revisão inicial", "R$"],
      ["imprevistos", "Reserva para imprevistos", "R$"], ["nParc", "Número de parcelas", "", "parcelas"],
      ["valorParc", "Valor da parcela", "R$"], ["kmMes", "Rodagem mensal", "", "km"]
    ]],
    ["HR-V: uso mensal", [
      ["combustivel", "Combustível", "R$"], ["seguro", "Seguro", "R$"], ["ipva", "IPVA (provisão mensal)", "R$"],
      ["licenc", "Licenciamento", "R$"], ["manut", "Manutenção preventiva", "R$"],
      ["pneuPreco", "Preço do jogo de pneus", "R$"], ["pneuVida", "Vida útil dos pneus", "", "km"],
      ["margem", "Margem para alinhamento e imprevistos", "R$"]
    ]]
  ];

  P.CHECKLIST = [
    "Confirmar o mês da compra do HR-V",
    "Obter cotação de seguro",
    "Fazer avaliação mecânica independente",
    "Validar a revisão de R$ 7.500",
    "Confirmar a parcela do consórcio",
    "Confirmar saldo, juros e condições de antecipação das dívidas",
    "Conferir se o orçamento da LDT cobre contador, hospedagem, ferramentas, sistemas, tributos, taxas, suporte e marketing",
    "Definir com o contador a compra do carro pela pessoa física ou jurídica, preservando o capital de giro",
    "Confirmar a medida e a especificação correta dos pneus"
  ];
})(window);
