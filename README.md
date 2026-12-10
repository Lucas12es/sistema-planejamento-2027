# Planejamento Financeiro 2027

Painel de planejamento financeiro da LDT Negócios & Soluções: fluxo de caixa mês a mês, objetivos do casamento, compra e custo do HR-V, orçamento da casa, custo consolidado, dívidas e configurações editáveis.

Site estático em HTML5, CSS3 e JavaScript puro. Não usa framework, não precisa de Node.js e não tem etapa de build.

## Estrutura

```
index.html          página única com o menu lateral e as seções
css/styles.css      identidade visual, tema claro e escuro, responsividade
css/print.css       layout do relatório em PDF (A4 paisagem)
js/util.js          formatação (moeda, porcentagem, escape de HTML)
js/data.js          premissas padrão do PDF, seções, campos de configuração, checklist
js/calc.js          motor de cálculo (função pura)
js/views.js         telas de cada seção
js/app.js           estado, navegação, eventos e persistência
assets/favicon.svg  ícone
robots.txt          bloqueia indexação
_headers            cabeçalhos de segurança do Cloudflare Pages
```

## Como abrir localmente

Abra o `index.html` no navegador. Para servir por HTTP, rode `python3 -m http.server 8080` na raiz e acesse `http://localhost:8080`.

## Como funciona

- As premissas padrão vêm do relatório "Planejamento Financeiro 2027 — pneus R$ 3.000" e ficam em `js/data.js`.
- Qualquer valor pode ser alterado em **Configurações**. Todas as seções são recalculadas na hora.
- Na seção **Fluxo de caixa**, a coluna "Sites vendidos" aceita um valor diferente para cada mês.
- Os dados editados ficam salvos no `localStorage` do navegador. Nada é enviado a servidor.
- A retirada pessoal fica fora do cálculo por padrão. Duas opções em Configurações permitem descontá-la antes e depois do casamento.
- Janeiro até o mês anterior ao casamento é a fase de acumulação. Do mês do casamento a dezembro, o plano desconta o custo de casado (casa, uso do carro, parcela do HR-V e consórcio).
- O desembolso inicial do HR-V (entrada, revisão e reserva de imprevistos) é descontado da sobra acumulada.

## Relatório em PDF

O botão **Relatório PDF** no topo monta um relatório completo com os valores atuais (inclusive os que você editou) e abre a janela de impressão do navegador. Escolha **Salvar como PDF** como destino. O nome do arquivo já sai como `Planejamento-Financeiro-2027-AAAA-MM-DD`.

## Deploy no Cloudflare Pages

1. No painel da Cloudflare, abra **Workers & Pages** > **Create** > **Pages** > **Connect to Git**.
2. Escolha este repositório e a branch `main`.
3. Configure:
   - **Framework preset:** None
   - **Build command:** deixe vazio
   - **Build output directory:** `/` (raiz do repositório)
4. Salve e faça o deploy. Cada push na `main` publica uma nova versão.

O arquivo `_headers` aplica cabeçalhos de segurança, e o `robots.txt` junto com a meta `noindex` evitam indexação.

### Privacidade

O site é público para quem tiver o endereço. Para restringir o acesso, ative o **Cloudflare Access** (Zero Trust) sobre o domínio do projeto e permita só o seu e-mail. Mantenha o repositório privado se não quiser expor os valores padrão em `js/data.js`.

## Limitações

- As projeções dependem das vendas e dos recebimentos informados e não substituem o contador.
- O financiamento do HR-V é considerado ativo em todos os meses depois do casamento.
