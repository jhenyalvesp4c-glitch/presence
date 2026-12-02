# Módulo financeiro (frontend)

Rota `/financeiro` (`src/routes/financeiro.tsx`). Etapa 1: frontend. Etapa 2 (feita): **backend no Supabase**, com as mesmas telas. Sem login, continua funcionando só neste aparelho.

## Telas
- **Briefing inicial** (`components/finance/Briefing.tsx`): 10 etapas (início, contas e saldos, cartões, faturas atuais, fixas, compras no débito, compras no crédito, parcelas em andamento, metas, resumo). Aparece no primeiro acesso; dá para pular etapas, voltar, refazer (menu ⋯) ou "Explorar com dados de exemplo".
- **Visão geral** (`Dashboard.tsx`): saldo, receitas, despesas, faturas abertas, parcelas futuras, resultado do mês; rosca por categoria; "por que seus gastos subiram?"; evolução; receitas × despesas; comprometimento dos próximos 12 meses por cartão; próximos vencimentos; alertas; campo "Diga ao Orion".
- **Contas e cartões** (`Accounts.tsx`): cartões desenhados (limite, fatura atual, uso) e contas; área individual com fatura atual, próximas faturas, parceladas, histórico, compras no débito e despesas do mês.
- **Parcelas** (`Installments.tsx`): pagas/restantes/término por compra, linha do tempo, tabela de parcelas e projeção.
- **Movimentações** (`Transactions.tsx`): por mês, agrupadas por dia, com busca e filtros; editar e excluir.
- **Metas** (`Goals.tsx`): guardar, reserva, quitar cartão, economizar por mês, limite por categoria.
- **Adicionar movimentação** (`QuickAdd.tsx`): formulário rápido (débito, crédito, dinheiro, pix; parcelado vira compra parcelada) e **lançamento por frase** com tela de confirmação.

## Estrutura do código
- `src/lib/finance/types.ts`: formas dos dados (já no formato que irá para o banco).
- `calc.ts`: **toda a regra**, pura e testada (`src/test/finance.test.ts`): fatura em que uma compra cai (fechamento/vencimento), parcelas pagas/restantes/término, projeção, categorias, alertas, "por que aumentou", saldos e limites.
- `parse.ts`: interpreta frases ("Hoje comprei um livro de R$ 30 no débito pelo Nubank") e devolve um `Draft` + o que faltou. **É por regras, não IA**: para ligar o assistente, basta trocar `parseNatural` por uma chamada que devolva o mesmo `Draft`; a tela de confirmação não muda.
- `mock.ts`: dados de exemplo sempre relativos a "hoje".
- `repo.ts`: interface `FinanceRepo` (`load/save/reset`) e a implementação local (`localStorage`, chave `presence.financeiro.v1`). `store.tsx` usa só essa interface.

## Realizado × previsto
O painel separa **o que já aconteceu até hoje** do que ainda vai acontecer no mês (salário do dia 30 só conta no dia 30). Os indicadores mostram o realizado e, embaixo, "a receber" e "a pagar"; "Resultado até hoje" mostra também o previsto do fim do mês. O bloco **"Para onde vai o seu saldo"** (`cashflow` em `calc.ts`) projeta os próximos 60 dias: entradas e fixas pagas em conta que ainda vão acontecer e o vencimento de cada fatura, com o saldo depois de cada item, e avisa quando fica negativo. Compras no crédito, parcelas e fixas no cartão não entram à parte: já estão dentro da fatura. O saldo da conta também acompanha salário e fixas quando o dia passa (depois da data do saldo informado).

## Regras que valem saber
- Fatura de uma compra no crédito: compras até o dia de fechamento entram na fatura que vence no próximo vencimento depois do fechamento (`invoiceMonthOf`).
- Parcela conta como paga depois do dia de vencimento, ou pelo número informado ("já paguei N"). A última parcela absorve os centavos.
- Despesas do mês: compras na data da compra, parcelas no mês de vencimento, fixas todo mês.
- Saldo da conta = saldo informado no briefing ± movimentações feitas depois dele (crédito não mexe no saldo). Limite livre = limite livre informado − gastos no crédito depois dele.

## Backend (Supabase)
**Tabelas** (schema `presence_app`, migração `20261122000100_presence_app_financeiro.sql`): `fin_settings`, `fin_accounts`, `fin_cards`, `fin_plans`, `fin_recurring`, `fin_transactions`, `fin_goals`. Chave `(user_id, id)`, com `id` em texto (o mesmo do app, ex.: `card-nubank`). Valores em `numeric(14,2)`, datas em `date`, meses em `aaaa-mm`. `adjustments` (cartão) e `pauses` (fixas) são `jsonb`. **RLS só para logados, sem política nem permissão para `anon`** (dado sensível); cada pessoa vê só o que é seu (`owner_id()`). Não há chaves estrangeiras entre elas: o app já cuida da consistência (apagar um cartão tira as parcelas dele).

**Camadas**
- `db-map.ts` (puro, testado): `toRows`/`fromRows` e `diffRows` (só o que mudou vai para a rede).
- `cloud-repo.ts`: `CloudFinanceRepo` (`load/save/reset` + `status`/`subscribe`). Ao abrir lê tudo (paginado); grava em ordem, uma gravação por vez; se falhar guarda cópia no navegador e mostra "Não consegui salvar".
- **Migração automática**: se a nuvem está vazia e o navegador tem dados, sobem uma vez; a cópia local vira `presence.financeiro.v1.migrado` (reserva, nunca apagada sozinha).
- `store.tsx` expõe `sync` (`saving | saved | local | error`) e recarrega ao voltar para o app (traz o que foi lançado em outro aparelho).
- Indicador no topo do Financeiro (`SyncDot`): "Salvo na nuvem", "Salvando…", "Só neste aparelho · entre na conta" ou erro.

**Fatura com total do banco** (`Card.declared`, coluna `fin_cards.declared`): por mês de vencimento, a pessoa informa o total que o banco mostra. As compras e parcelas cadastradas abatem desse total e o que falta aparece como "Outros valores (ainda não detalhados)" (`Invoice.adjustment`); o total não muda ao detalhar, então não duplica. Se os itens passarem do total informado, `Invoice.over` avisa. `adjustments` (soma fixa) é o formato antigo: `migrateInvoiceTotals` converte para `declared` ao abrir, mantendo o total que já aparecia. Na tela do cartão, a aba "Faturas" navega mês a mês.

**Sobra de caixa** (`monthClose` / `cashBreakdown` em `calc.ts`): saldo de hoje + o que ainda entra no mês − contas que saem da conta − faturas abertas dos cartões (compras e parcelas no crédito já estão dentro das faturas). A bola da visão geral abre o detalhamento (`MonthBreakdown.tsx`, vindo do Lovable e adaptado para essa conta); a função `monthBreakdown` (resultado por competência, sem faturas) segue disponível, mas a tela usa a de caixa. Faturas são mostradas pelo **mês de fechamento** (`closingYmOf`); internamente continuam indexadas pelo mês de vencimento. Sem tabelas novas: tudo é calculado a partir dos dados já na nuvem.

**Próximos meses** (aba `meses`, `Months.tsx`, `monthPlan` em `calc.ts`): projeção de 6, 12 ou 18 meses a partir do saldo de hoje: entradas (salário e outras fixas), contas fixas e assinaturas pagas em conta, avulsos futuros e as faturas dos cartões **no mês em que vencem**; compras, parcelas e assinaturas no cartão aparecem dentro de cada fatura (e somam em "parcelas nas faturas" e "assinaturas no total" sem duplicar). Mês atual: só o que ainda falta. O saldo acumulado bate com `cashflow`. Pela voz: ferramenta `financeiro`, ação `meses`.

**Voz** (`src/lib/voice/finance-tool.ts`, ferramenta `financeiro`): `resumo`, `categorias`, `saldo`, `fatura`, `parcelas`, `assinaturas`, `ultimos` e `lancar` (frase → `parseNatural` → grava em `fin_transactions`; só grava se entendeu valor, forma de pagamento e conta/cartão; parcelado não). Usa `calc.ts` no servidor, então os números são os mesmos da tela.

**Voz: o que o Orion faz no financeiro** (ferramenta `financeiro`; leitura em `finance-tool.ts`, alterações puras em `finance-write.ts`, gravadas com `persistChange`, que envia só a diferença):
- Consulta: `resumo`, `detalhe` (por que sobra/falta), `meses`, `categorias`, `saldo`, `fatura` (por mês de fechamento), `parcelas`, `parcela_detalhe`, `assinaturas`, `fixas`, `metas`, `ultimos`, `abrir` (abre a aba; com `cartao`/`conta` abre o detalhe).
- Alteração: `lancar`, `pausar`/`reativar`, `fatura_total`, `detalhar` (parcelada, à vista ou assinatura dentro da fatura, sem mudar o total e sem consumir limite), `cadastrar_parcelada` (com parcelas pagas alinha o calendário e não consome limite), `cadastrar_fixa` (conta fixa, entrada fixa ou assinatura), `editar` (movimentação, fixa/assinatura, parcelada, saldo de conta, limite/fechamento/vencimento de cartão, meta) e `excluir`.
- **Excluir sempre pede confirmação** (`precisa_confirmar` → só com `confirmado: true`). Falha ao gravar não muda nada. Depois de gravar, o servidor manda `{tipo: "atualizar"}` e a tela recarrega do banco (`orion:financeiro-atualizado`).

**Próximo**: Open Finance (agregador) alimentando `fin_transactions`, com o mesmo `id` estável por lançamento do banco para não duplicar.

## Acerto de contas (aba "Acerto de contas")
- Para quem compra no cartão um do outro: cada acerto é com uma pessoa; cada compra diz em qual cartão foi e de quem é (toda, dividida ou outra %); pix já feitos entram no saldo.
- Saldo (centavos): `owedToMe − owedByMe + pix que eu fiz − pix que ela fez`; positivo = a outra pessoa paga. Lógica pura em `src/lib/finance/settle.ts` (testes em `src/test/settle.test.ts`).
- "Ler extrato": foto, PDF ou texto → IA devolve as compras (`statement.functions.ts`); a pessoa marca de quem é cada linha antes de lançar. Linhas já lançadas vêm desmarcadas.
- Saídas: copiar texto (WhatsApp), baixar imagem (PNG) e PDF pela impressão do navegador (`settle-export.ts`).
- Banco: `fin_settlements` e `fin_settlement_items` (migração `20261126000300_fin_settlements.sql`), RLS só do dono, sem `anon`.

## Gasto dividido com outra pessoa (compra, parcelada ou conta fixa)
- Em qualquer despesa há "Dividir com alguém": nome da pessoa e a fatia dela (50% por padrão, ou outra). Vale para qualquer pessoa, não só uma.
- O total do banco NÃO muda (você paga a fatura cheia). A parte dela vira **receita a receber** (`source: "compartilhada"`, mesmo dia do gasto), então "previsto" e "sobra" refletem só a sua metade.
- Na fatura do cartão: chip "com Fulano · 50%", resumo (banco / a receber / minha parte) e a chave **Valor do banco | Só a minha parte**.
- Dados: `shared jsonb` em `fin_transactions`, `fin_plans` e `fin_recurring` (`{"person","percent"}`); lógica em `calc.ts` (`sharedPart`, `myPart`, `invoiceFor`.`othersOwe/mine`).
- Contas da casa (acerto de contas): "Contas da casa" cola as contas cheias e divide pela "divisão padrão" do acerto.

## Orion no financeiro (conversa, voz e prints)
- Na tela do Financeiro há o painel **Orion do financeiro** (aberto na aba Acerto): conversa escrita com anexos (imagens, PDFs, texto). Na voz funciona igual, sem imagens.
- Ferramenta `acerto` (`src/lib/voice/settle-tool.ts`): listar, ver, extrato, criar, lançar (várias linhas de um print), contas da casa, pix, editar, excluir, divisão padrão, quitar/reabrir e excluir acerto. Excluir sempre pede confirmação. Compras repetidas não duplicam.
- Ferramenta `financeiro` ganhou `dividir` e os campos `dividir_com`/`percentual_dela` ao lançar, cadastrar parcelada/fixa e detalhar.
- Regra do Orion: nunca adivinhar de quem é cada compra nem em qual cartão foi; pergunta só o que faltar e usa a explicação escrita junto do print.

## Categorias editáveis
A pessoa renomeia, troca cor/ícone/palavras-chave, oculta e cria categorias (botão "Editar / criar" no seletor de categoria de qualquer formulário). Os ajustes ficam em `fin_settings.categories` (jsonb; `FinanceState.categories`) e valem em cartão, débito, fixas, assinaturas, metas e filtros. Código: `src/lib/finance/categories.ts` (listas vivas `CATS`/`EXPENSE_CATS`/`INCOME_CATS` reescritas por `applyCategories` no `FinanceProvider`), `category-edit.ts` (uso e apagar → "Outros"/"Renda extra"), `src/components/finance/CategoryEditor.tsx`. "Outros" e "Renda extra" nunca somem. A voz e o MCP (servidor) ainda enxergam só as categorias de fábrica; um id desconhecido cai em "Outros".

## Cofrinho (dinheiro separado para parcelas)

- Uma conta do tipo **Cofrinho** guarda dinheiro reservado. Em cada compra parcelada, o campo **Quem paga as parcelas** liga a compra a um cofrinho (`fin_plans.funded_by`).
- A **fatura** continua com o valor do banco. Ela mostra quanto o cofrinho paga e quanto **sai do seu bolso** (`Invoice.funded` / `own`, sempre só a sua parte; a de outra pessoa fica de fora) e tem o filtro Tudo / Do cofrinho / Do meu bolso. A tela de **Compras parceladas** tem o mesmo filtro.
- Quando a fatura é paga (data de pagamento depois da data do saldo informado), as parcelas saem do cofrinho sozinhas (`accountBalance`). Os totais gerais não mudam: o saldo do cofrinho conta como dinheiro e a fatura como saída.
- A conta do cofrinho mostra o painel "Cofrinho das parcelas": quanto tem, quanto ainda vai sair, sobra ou falta, e mês a mês até quando cobre (`cofrinhoInfo`).

### Saldo livre × cofrinhos

- **Saldo disponível** (`totalBalance`) é só o dinheiro livre das contas e carteiras. O que está nos cofrinhos aparece à parte ("Guardado nos cofrinhos", `reservedBalance`).
- Nas contas de caixa (sobra de caixa, próximos meses, fluxo de caixa, simulação de compra), cada fatura entra só pela parte que **sai do saldo**: valor do banco menos o que o cofrinho paga (`cashOut`). As parcelas do cofrinho saem do cofrinho, nunca do saldo.
- Em **Próximos meses**, cada mês mostra "Cofrinhos pagam" e marca as parcelas do cofrinho dentro da fatura. Na aba **Próximas** do cartão, cada fatura mostra "Cofrinho paga X · Do seu saldo Y".

### Filtro de cofrinho (vale em todas as telas)

O filtro **Ver: Tudo · Sem cofrinho · Só cofrinho** (`CofFilter`, `useCofView`, fica guardado no navegador, padrão **Sem cofrinho**) aparece na Visão geral, em Contas e cartões, dentro de cada cartão, em Compras parceladas e em Próximos meses. Só aparece se existir um cofrinho.

- **Tudo:** saldo livre + cofrinhos e o valor inteiro das faturas.
- **Sem cofrinho:** só o que sai do seu saldo. A parcela de outra pessoa numa compra paga por cofrinho conta aqui até ela pagar.
- **Só cofrinho:** o dinheiro guardado e o que os cofrinhos pagam.

As contas ficam em `calc.ts`: `invAmount`, `linesIn`, `viewBalance` e o parâmetro `view` de `monthClose`, `cashBreakdown`, `monthPlan` e `cashflow`.

### Metas que descontam da sobra de caixa

- Cada meta tem o liga/desliga **Descontar da sobra de caixa** (`fin_goals.reserve`), no formulário e no cartão da meta. Há também um liga/desliga geral na Visão geral e em Próximos meses ("Descontar minhas metas da sobra", guardado no navegador).
- O que cada meta ligada reserva (`reservesFor`): **limite de categoria** = o que ainda não foi gasto do limite no mês atual (e o limite inteiro nos meses seguintes); **economizar por mês** = o que falta guardar no mês; **guardar, reserva e quitar cartão** = "Reservar por mês" (até completar a meta).
- A sobra de caixa mostra a linha "− Minhas metas do mês" e o detalhe ganha o grupo "Minhas metas do mês". Em Próximos meses, cada mês traz as metas ligadas. Com a visão "Só cofrinho" as metas não entram.

### Contas fixas

Em **Contas fixas e assinaturas** (aba antes chamada "Assinaturas") fica a lista das contas fixas e do salário: dá para ver, editar valor, dia e conta, pausar, excluir e criar. Antes isso só existia dentro de "Refazer o briefing".

### Metas de gasto por categoria

- A meta "Limitar gastos de uma categoria" (ex.: iFood R$ 200) soma o que você gastou na categoria no mês, em débito, Pix, dinheiro, crédito, parcelas e contas fixas, **só a sua parte** (a de outra pessoa fica de fora). Função: `categorySpent` / `spendGoals` em `calc.ts`.
- **No crédito, a compra conta no mês em que a fatura fecha**: até o dia de fechamento do cartão entra no mês; depois do fechamento, no mês seguinte (`spendMonthOf`). Débito, Pix e dinheiro contam no mês da data.
- A **Visão geral** mostra o bloco "Metas de gasto do mês" (barra verde, amarela perto do limite e vermelha se passar). Ao lançar uma despesa, o formulário mostra "iFood: você já gastou X de Y… com esta compra fica Z" e, ao salvar, um aviso com o que falta ou o quanto passou.

### Acerto de contas: compra parcelada

No acerto de contas, uma compra com **Parcela "9/18"** (ou "9 de 18") gera sozinha uma parcela por mês nos meses seguintes ("10/18" em dezembro, até "18/18"), no mesmo dia, com o mesmo cartão e a mesma divisão (`expandInstallments` em `settle.ts`). As parcelas automáticas aparecem com a etiqueta "parcela automática", entram na conta do mês e no texto do WhatsApp, e mudam editando a primeira parcela lançada. Não duplica se a parcela do mês já foi lançada à mão. Só vale em acertos abertos.

No mesmo formulário, **Como se repete?**: *Só esta vez*, *Parcelada* (9/18) ou *Fixa (todo mês)*. O gasto fixo entra todo mês, no mesmo dia, com o mesmo cartão e a mesma divisão, até o mês "até" (opcional); fica guardado como parcela `fixa` ou `fixa:AAAA-MM`. Cada mês entra na conta do acerto. O acerto não mexe nos saldos do financeiro (só o Pix que você registrar para ele, quando existir essa ligação).

### Acerto de contas na sobra de caixa

O que o acerto de contas pede de você entra na **sobra de caixa** e em **Próximos meses**, mês a mês, do mês atual em diante (`acertoByMonth` em `settle.ts`, `useAcertoByMonth` em `settle-data.ts`):
- **O que você paga:** compras no cartão do outro (a sua parte), parcelas automáticas e gastos fixos, com o pix que você fez já abatido. Aparece como "− Acerto de contas (o que você paga)" no detalhe da sobra e como "Acerto de contas" em cada mês.
- **O que vão te pagar:** compras no seu cartão que são dele (ex.: assinatura que ele paga), com o pix que ele fez abatido. Entra como linha **separada** ("+ Acerto de contas · o que vão te pagar"), sem ser abatida do que você deve à mesma pessoa.
- Ficam de fora os itens que já vêm do financeiro (compras divididas no seu cartão: já estão na fatura e no a receber), os pix "aguardando" e os acertos encerrados. Meses antes do atual também ficam de fora. Os saldos das contas não mudam.

### "Por que sobra": detalhes de cada item

Em Visão geral → "ver detalhes", tocar numa fatura abre as compras, parcelas e fixas que ela traz (com valor, data e etiquetas "parcela 4/15", "fixa", "cofrinho", "com Felipe"), na visão escolhida: a soma dos itens é o valor da linha. O acerto de contas lista os lançamentos do mês e as metas mostram como chegaram ao valor (limite, já gasto, o que falta). Fica em `Entry.detail`, montado em `cashBreakdown`.

### Sobra até o próximo salário

Na Visão geral, o botão **"Sobra até: o fim do mês | o próximo salário (29/12)"** (padrão: próximo salário) escolhe até quando a sobra vale. Com "o próximo salário", a sobra desconta também as **assinaturas e contas fixas do mês seguinte que caem antes do dia do salário** (salário dia 30 → de 1/12 a 29/12; `nextCycle` em `calc.ts`; o dia do salário é o da maior receita fixa ativa). Não entram: parcelas, compras novas, o acerto de contas e o que cai no dia do salário ou depois (sai do salário seguinte). Assinaturas pausadas no mês seguinte ficam de fora. O detalhe da sobra ganha o grupo "Até o próximo salário".

## Cofrinhos (aba "Cofrinhos")

Dinheiro separado para o que vai sair ao longo dos meses (Nubank, Mercado Pago…). Tabelas `fin_pots` e `fin_pot_entries` (migração `20261211000100`, RLS só do dono, sem `anon`); lógica pura em `src/lib/finance/pots.ts` (testes em `src/test/pots.test.ts`), nuvem em `pots-data.ts`, tela em `components/finance/Pots.tsx`.
- Cada cofrinho tem movimentos: **depósito** (entrou: de uma conta, rendimento ou valor que já estava guardado), **conta** (o que sai num mês; "reservado" até clicar em *Paguei*; pagar antes do mês aparece como antecipado) e **previsto** (ainda vai entrar, ex.: o que o marido vai transferir; *Recebi* vira depósito).
- **Guardar dinheiro** escolhendo uma conta tira o valor do saldo dela (`balanceBase`); excluir a entrada devolve. Sem conta = "já estava separado" (não mexe no saldo).
- Tipos: *quitar parcelas* (valor por mês até bater o total; o último mês leva os centavos), *conta do mês* e *livre*. Cada mês mostra Pago / Reservado / Falta dinheiro.
- **Fatura**: cofrinho ligado a um cartão mostra, na fatura do mês (Contas e cartões → fatura), "reservado nos cofrinhos" e quanto fica do saldo, separado do que já foi pago. Ainda não entra nas contas de caixa, em Próximos meses nem na Visão geral.
- "Começar com os meus cofrinhos" cria os cinco combinados (Pix no crédito, contas de casa, Kindle do marido, cílios, Kindle dela) com os valores informados; tudo editável.
