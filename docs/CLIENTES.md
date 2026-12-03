# Clientes (Demandas → Documentação → Clientes)

Carteira de clientes com ficha própria, ligada aos dossiês do projeto.

- **Ficha:** nome, contato, segmento, e-mail, telefone, CNPJ/CPF, plano, valor mensal, situação (ativo, em negociação, pausado, encerrado), fim do contrato e observações.
- **Vínculo com o dossiê:** no cadastro, escolha o dossiê do projeto. As demandas daquele dossiê aparecem na ficha e podem ser marcadas como feitas dali.
- **Documentos:** anexos reais (Storage); o Orion lê o texto dos arquivos para achar depois.
- **Reuniões:** vincule atas existentes (`meetings.client_id`).
- **Acessos:** só onde fica e o usuário. Senhas não são guardadas.
- **Histórico:** anotações com data.
- **Vencimentos:** contrato que vence em até 30 dias fica em destaque (radar, resumo, ficha); pausado e encerrado não alertam.
- **Orion:** cada cliente (ficha + documentos + histórico) entra no `loadCorpus`, então a busca e as perguntas do Orion o encontram.

Tabelas: `clients`, `client_docs`, `client_log`, `client_access` (RLS só do dono) e `meetings.client_id`. Regras puras em `src/lib/clients.ts`.

## Pasta ligada a um dossiê (Documentação → Biblioteca)

- Ao criar uma pasta (ou pelo seletor no topo da pasta) dá para escolher o **dossiê**. A pasta mostra a **página do dossiê**: visão geral, documentos da pasta, demandas, logins, reuniões, registros/notas e o cliente.
- Demandas: pelo nome do dossiê (podem ser marcadas como feitas ali). Logins: os logins do dossiê (senhas só neste navegador). Reuniões: vincule atas existentes (`meetings.dossier_id`). Registros: anotações do Orion marcadas com o dossiê e notas do projeto.
- Novos tipos de documento em "Clientes": Contrato, Proposta, Ficha do cliente e Termo.

## Importar dos dossiês e tudo ligado ao dossiê
- **Importar dos dossiês** (botão em Clientes): lista os dossiês do projeto que ainda não têm cliente, com busca e marcação; cada marcado vira um cliente já ligado ao dossiê (`importDossiersAsClients`).
- **A ficha puxa tudo do dossiê vinculado:** documentos das pastas da Biblioteca ligadas a ele, reuniões vinculadas ao dossiê, demandas (inclusive de vários dossiês, via `demand_executions`), registros e notas, e os logins da Documentação (só usuário/responsável; senhas ficam no navegador). Consulta em `useClientLinks` (`src/lib/data/clients.ts`).

## Painel do topo
Por padrão mostra a **Saúde da carteira** (`PortfolioHealth`): implantação média dos clientes ativos (anel), lista "quem precisa de você" (menos andado primeiro, com travados e dias sem contato) e três cartões (sem implantação iniciada, demandas abertas, sem contato há 30 dias). O seletor alterna para **Receita e vencimentos**, que fica guardado até a pessoa cadastrar valores e datas. Regras em `src/lib/portfolio.ts` (testadas em `src/test/portfolio.test.ts`).


## Logins e senhas: senha visível e acessos da ficha
- **Logins e senhas** (Documentação → Logins dos Dossiês): a senha aparece por padrão (o olho esconde; botão para copiar). Autorizado pela usuária.
- **Ficha do cliente → Acessos:** campo **Senha** além do usuário. O acesso (onde, usuário, observação) vai para o banco como antes (`client_access`); a **senha fica só neste navegador** (`src/lib/login-store.ts`, `presence.logins.v1`), nunca no banco, na IA, no MCP nem no segundo cérebro. O acesso também entra em **Logins e senhas** ligado ao dossiê do cliente (id `a-<acesso>`), e apagar o acesso apaga o login. Mostra a senha na ficha com olho e copiar.
- Consequência: as senhas não aparecem em outro aparelho nem para outra pessoa; limpar os dados do navegador as apaga. (Guardar no banco, criptografado, é uma decisão à parte — peça antes.)

## Onde fica a página de Clientes
**Demandas → botão "Clientes"** (no lugar do botão "Notas"), em `/demandas?aba=clientes`. Saiu da aba Documentação (que ficou com Biblioteca, Treinamentos e Playbooks); os vínculos com dossiês, reuniões e demandas não mudaram. As **notas** continuam na Visão geral (faixa "Notas", "ver mais"). Links antigos `?secao=cli` abrem a página nova.

O botão de copiar de cada acesso (ficha do cliente → Acessos) copia **usuário e senha** prontos para enviar:
```
Usuário: fulano@empresa.com
Senha: ********
```
(sem senha cadastrada, copia só o usuário).

### Tarefas de clientes

Uma tarefa criada dentro da ficha do cliente (aba Tarefas) fica ligada a ele (`tasks.client_id`) e vai para a categoria **Clientes** das Tarefas (criada na primeira vez), não para "Demandas". Na página Tarefas, o nome do cliente aparece ao lado da tarefa (qualquer projeto: `useAllClients`) e a categoria Clientes separa tudo o que é para os clientes. Ao escolher um cliente ao criar a tarefa por lá, a categoria também vira Clientes (se você não escolheu outra).

Na página Tarefas, ao filtrar a categoria **Clientes**, a lista fica **separada por polo**: um bloco para cada um (ordem alfabética, "Sem polo" no fim), com o nome, quantas tarefas pendentes e, dentro, as tarefas por data (`groupByPolo` em `src/lib/task-polo.ts`).

A lista de Tarefas é **dividida por categoria** (Clientes, Demandas, Autocuidado…, na ordem das categorias), cada uma com o seu título e quantas tarefas pendentes. Dentro de "Clientes", cada polo tem o seu bloco. Em semana, mês e todas, dentro de cada categoria as tarefas ficam separadas por dia.

### Imagens e arquivos nas tarefas

Ao criar ou editar uma tarefa (na ficha do cliente, em Tarefas ou na janela de editar) dá para **anexar imagens e arquivos**: botão "Anexar imagem ou arquivo", **colar um print (Ctrl+V)** ou **arrastar** para a área. Os arquivos vão para o Storage (pasta `tarefas`, até 8 por vez e 25 MB cada) e ficam em `tasks.attachments`. Na lista aparecem as miniaturas (até 4); tocar abre em tela cheia (`TaskFiles.tsx`).

Na aba **Tarefas** da ficha do cliente, cada tarefa tem **editar** (a mesma janela da página Tarefas: título, categoria, data, hora, lembrete, cliente, anexos) e **excluir** (com confirmação).

O anel de cada cartão de cliente mostra a **porcentagem das tarefas criadas para ele que já foram feitas** (`clientTaskProgress`); sem tarefas aparece "—".

### Clientes: quem precisa de você pelas tarefas

- **Filtro "Quem precisa de você (tarefas)"** na lista de clientes: Atrasadas (data já passou), Para hoje, Com pendentes, Sem tarefas e Em dia, cada um com a contagem. Ao filtrar, os clientes com mais atrasadas vêm primeiro (`clientTaskStats`, `matchesAttention`, `byAttention`).
- **Caixa de etapa em cada cartão:** as tarefas do cliente são as etapas, na ordem em que foram criadas. O cartão mostra "Etapa atual · 3 de 4", o nome da etapa, uma barrinha com as etapas feitas e "Depois: …" com o que falta. Fica vermelha se há atrasada, azul se está andando e verde quando tudo foi feito (`clientSteps`).

### Tarefas padrão dos clientes

O botão **Tarefas padrão** (na lista de clientes) abre o modelo: as tarefas que **todo cliente novo ganha**, na ordem (a ordem de criação é a ordem das etapas). Dá para editar o texto, mudar a ordem, apagar, acrescentar e ligar/desligar "criar automaticamente". Depois de criadas, são tarefas normais do cliente: cada uma se edita ou se exclui na ficha. Sem nada salvo, vale o modelo que já vem com o Orion. O botão **"Criar nos clientes que ainda não têm tarefas"** aplica nos clientes que já existem (só os que não têm nenhuma); na ficha de um cliente sem tarefas há **"Criar as tarefas padrão"**. Não repete tarefa que o cliente já tem. Tabela `client_default_tasks` (RLS por dono).

O mesmo modelo também fica em **Documentação → Playbooks**, no cartão **"Tarefas padrão do cliente"** (abre a mesma janela do botão "Tarefas padrão" em Clientes).

Na aba **Tarefas** da ficha, quando o cliente já tem tarefas, o botão **"Aplicar as tarefas padrão"** mostra o que será criado (as do padrão que ele ainda não tem) e as tarefas dele que não estão no padrão: marque as que quer apagar para ele ficar igual ao padrão (as não marcadas ficam). Nada é apagado sem marcar.

Na aba **Tarefas** da ficha, cada tarefa tem **setas para subir e descer** e dá para **arrastar** para outra posição. A ordem fica salva (`tasks.client_order`); a "etapa atual" do cartão segue essa ordem. Tarefa nova entra no **fim** da lista (não mais no topo).

## Clientes como página central
- Em Demandas (P4C) a aba **Clientes** é a primeira e abre por padrão. A antiga "Visão geral"/Kanban virou a aba **Demandas antigas** (histórico).
- Trabalho geral (que não é de polo): crie um cliente com o seu nome e coloque as tarefas nele.

## Pessoas
- Aba **Pessoas** na ficha (nome + função; tabela `client_people`). Cada tarefa pode ter "Para quem?" (`tasks.person_id`), com "+ nova pessoa…" na criação.
- Botão **Novo usuário** cria os passos: Criar usuário, Enviar acessos, Confirmar acesso (ligados à pessoa).

## Card do cliente
- Sem "Mensal"/"Fim do contrato" (o contrato continua na ficha). O card mostra: etapa atual com botão ✓ (conclui e avança), chips de urgência (atrasadas/hoje/em dia/abertas), próxima tarefa com data, pessoas e "+ tarefa" rápida. Sem tarefas: botão "Criar as tarefas padrão". Componentes em `ClientCardParts.tsx`.

## Colar acessos (aba Acessos)
- Botão "Colar e organizar acessos": cola a lista (nome, tipo de acesso, e-mail, senha), o app separa cada pessoa e mostra uma prévia antes de salvar. Campos: Onde = (sistema ·) tipo, usuário = e-mail, observação = nome, senha só no navegador.
- A leitura é **local** (`src/lib/access-paste.ts`, sem IA externa), porque as senhas não podem sair do navegador. Entende também sem rótulos (nome, e-mail e senha em linhas seguidas; o "@" marca o e-mail). Formatos: lista numerada ou blocos separados por linha em branco, com rótulos Tipo/Perfil/Função, E-mail/Login/Usuário, Senha, Nome.

## Ficha do cliente (visual minimalista)
- Abre direto em **Tarefas**. Abas só com ícones (contador no canto), nome da aba como título da seção.
- Tarefas em **linha do tempo** com a etapa atual em destaque, filtro Abertas/Todas/Concluídas (padrão: Abertas), ✎ editar e ⋯ (excluir). Reordenar arrastando.
- Nova tarefa: botão **+** embaixo (abre o formulário; fica aberto para criar várias). "Apagar cliente" está no ⋯ do topo.

## Reuniões do cliente
- Aba Reuniões da ficha: **Iniciar agora** (abre /reunioes já ligada ao cliente e começa a gravar; `?gravar=1&cliente=<id>`), **Agendar** (cria um compromisso com data, hora, local e lembrete, ligado ao cliente: aparece em Tarefas, no Calendário e na ficha) e a lista de agendadas/gravadas. O microfone de uma reunião agendada conclui o compromisso sozinho quando a ata é salva (`?agendada=<id>`). Código: `client-meetings.ts`, `MeetingsTab`.

## Frentes (tarefas ao mesmo tempo)
- **Frente** = tarefa-mãe com **subtarefas** que andam em paralelo (`tasks.sub_mode` = `par`|`seq`, `tasks.subtasks` jsonb). Tem prazo (data/hora), progresso e conclui sozinha quando a última subtarefa é marcada. "Em ordem" libera uma subtarefa por vez.
- Ficha → Tarefas: as frentes ficam no topo (mais urgente primeiro, borda de luz se atrasada/perto do prazo); as tarefas comuns continuam na linha do tempo "Etapas em ordem". Criar: botão + → "Frente (com subtarefas)" (uma subtarefa por linha).
- Card do cliente: a etapa atual (ordem) + até 3 frentes abertas, cada uma com a próxima ação e ✓. As frentes contam nos chips de atrasadas/hoje e no painel de Prioridades. Lógica pura em `src/lib/fronts.ts`; telas em `FrontCard.tsx`.

## Avisos no card
- "+ aviso" no card pergunta: **Desta etapa** (guardado nos Detalhes da tarefa; some quando a etapa é concluída) ou **Geral** (o campo Observações do cliente; fica até você apagar, aparece também na ficha). Cada aviso tem a sua faixa colorida (âmbar = etapa, roxo = geral) e se edita tocando nela. "+ data de hoje" insere "30/11 · " numa nova linha. Código: `CardNotes` em `ClientCardParts.tsx`.

## Barra de Clientes (minimalista)
- A página abre já no filtro **Com pendentes** (o "Todos" continua ao lado). Uma linha só: busca, filtros de tarefas (atrasadas/hoje/pendentes/sem tarefas/em dia), **Novo cliente** e o menu **⋯** (Importar dos dossiês, Tarefas padrão, Aplicar roteiro padrão em todos). Sumiram os filtros de situação (Ativos/Em negociação/Pausados/Encerrados) e o seletor Cards/Tabela/Pastas — o código das visões de tabela/pastas continua, mas sem botão. No celular, o painel do topo fica escondido.

## Topo da página de Clientes
- O card grande "Seu trabalho" (prioridades/esta semana) foi removido: a página abre direto na busca, nos filtros de tarefas e nos cards dos clientes. No celular, o cabeçalho do projeto mostra só Pendentes e Concluídas.

## Ficha como folha (celular e tablet)
- Abaixo de 1280 px, ao tocar num cliente a **ficha abre por cima da lista** (folha de tela cheia, com a página de trás travada); fechar no X ou tocando fora. No desktop continua ao lado da lista.

## Treinamento agendado = turma
- Na aba Reuniões da ficha, o formulário de agendar tem **Reunião | Treinamento (turma)**. Treinamento cria também a turma (`training_sessions`), então aparece em Documentação → Treinamentos → Turmas, além do Calendário e das Tarefas. Dá para trocar o tipo depois, no lápis. O card mostra "Treinamento" (âmbar) em vez de "Reunião".

## Roteiros de treinamento: página de exemplos em cartões
- Na apresentação, um bloco com exemplos de **2 ou mais assuntos** (categorias: Tags, Anotações, Respostas rápidas…) mostra **um cartão grande por assunto**; tocar abre tudo daquele assunto (para que serve + todos os exemplos). As linhas de "porque" que começam com "Assunto:" vão para o cartão certo. O Orion (`training-ai.ts`) foi instruído a gerar assim no formato enxuto (Abertura → Checklist → Exemplos).
- Dentro da tela de um assunto (Tags, Anotações…) dá para **editar direto**: lápis em cada exemplo (abre o editor, com excluir) e "Editar" no "Para que serve" (um motivo por linha). Só aparece quando a apresentação foi aberta com permissão de salvar.

## Pergunte (texto ou voz) e filtro por etapa
- Barra "Pergunte" em Clientes: **microfone** (grava, transcreve e já pergunta). Respostas prontas (contratos, vencimentos…) saem na hora; o resto vai para a IA (`clients-ai.ts` / `clients-ai.functions.ts`, OpenAI), que recebe um **resumo** de cada polo (etapa atual, tarefas abertas, avisos, pessoas, próxima reunião — **sem** senhas, e-mails, telefones ou valores).
- A IA responde, indica os polos que combinam (botão **"Mostrar só esses"** filtra a lista, com chip para tirar o filtro) e, **só se pedido**, propõe ações (criar tarefa, escrever aviso geral) que você **confirma**.
- **Filtrar por etapa** (sem IA): agrupa etapas escritas de jeitos diferentes ("Aguardando horário de funcionamento" / "Solicitei o horário… aguardando") em um só caso (`etapa-groups.ts`).

## Gravar reunião direto da ficha
- Ficha → Reuniões → **Iniciar agora**: pergunta o tipo (Reunião, Entrevista, Treinamento, Livre) e **já começa a gravar**, sem abrir a página de Reuniões. A **barra de gravação** (`quick-recording.tsx`) fica à vista em qualquer tela, com tempo, o que está sendo dito, **Parar e ver a ata** e Cancelar. Ao parar, o texto vai para /reunioes (`?finalizar=1`), que monta a ata já ligada ao cliente (e conclui o compromisso, se a gravação veio de uma reunião agendada).
- Links de videochamada: no **aplicativo instalado** (janela própria), o link para fora não consegue pedir permissão de tela; `ExternalLink.tsx` oferece **copiar o link** (ou abrir mesmo assim) para usar no navegador.

## Organizar tarefas pendentes com IA

Em **Filtrar por etapa → Todas as pendentes (IA)**, o botão "Organizar com IA" envia só os **títulos** das tarefas pendentes (sem nomes de clientes, acessos ou valores) para `groupTasksAI` (`clients-ai.functions.ts`). A IA junta os títulos de mesmo propósito; `normalizeGroups` descarta títulos inventados e deixa o que sobrou como grupo próprio. Clicar num grupo filtra a lista de polos (mesmo chip "Mostrando"). O resultado fica no `localStorage` (`orion:grupos-tarefas`); tarefas novas entram como grupos próprios até "Reorganizar". Requer `OPENAI_API_KEY`.

As **frentes** entram junto com as tarefas nos dois grupos (etapa atual e IA): contam as subtarefas pendentes (em "em ordem", só a próxima na etapa atual). O seletor "Tudo / Só frentes" do painel filtra só as frentes.

## Data e hora dos avisos

Todo aviso mostra quando foi escrito (ex.: "01/12 · 15:35", horário de Brasília): aviso da etapa, da frente (card e ficha) e aviso geral do polo. O banco grava sozinho (`tasks.description_at`, `clients.notes_at`, gatilhos da migração `20261209000100`) sempre que o texto muda, em qualquer tela, e limpa quando o aviso é apagado. Avisos antigos de tarefas ficam sem data; os gerais usam a última atualização do polo.

## Gravação rápida: cópia de segurança

Ao parar a gravação, o texto também é guardado no navegador (`orion:gravacao-backup`) e só é apagado quando a ata é salva. Na página de Reuniões, uma gravação guardada que não virou ata aparece num aviso amarelo com **Montar a ata**, **Só ver o texto** e **Descartar**. A leitura da gravação pendente não depende mais do `?finalizar=1` na URL.

**Causa de uma gravação que não virava ata:** o roteador grava `finalizar=1` na URL como `finalizar="1"` (com aspas); a página comparava com `1` puro e ignorava o texto gravado. Agora os parâmetros são lidos por `qparam` (`src/lib/url-param.ts`), que tira as aspas, e a gravação pendente não depende mais da URL.

## WhatsApp do grupo no card

Cada cliente tem o campo **Grupo do WhatsApp (link de convite)** (`clients.whatsapp_url`, migração `20261210000100`). Com o link, o card ganha o ícone verde que abre o grupo direto; na ficha aparece o mesmo ícone, ou "+ Grupo do WhatsApp" para cadastrar. Só aceita endereços do WhatsApp (`chat.whatsapp.com`, `wa.me`): `src/lib/whatsapp-link.ts`. O WhatsApp não tem endereço para abrir um grupo pelo nome, só por convite; a ponte local do Orion não é usada aqui.

## Entregar até (limite)

Tarefas e frentes ganham o campo **até** ao lado da hora (e **Entregar até** na edição): a hora combinada continua em `due_time`; o limite fica em `end_time`. Com limite, o prazo que vale é ele: o card mostra "faltam 1 h" (`frontTone`/`limitChip` em `src/lib/fronts.ts`), fica âmbar quando falta menos de 6 h ou já passou da hora combinada, e vermelho "passou do limite há X" depois. Exige a data da tarefa.

## Posição dos clientes na lista

No começo ficam os clientes com tarefa, reunião ou treinamento **com data** (vencida, de hoje, de amanhã ou futura), da mais cedo para a mais tarde (atrasadas primeiro; 10h45 antes de 11h30; sem hora vale o fim do dia); depois vêm todos os outros em **ordem alfabética fixa** (`urgentKey` e `byUrgentThenName` em `src/lib/client-progress.ts`). Criar ou concluir tarefa sem data, ou mudar a quantidade de pendentes, não move ninguém. Quem já apareceu num filtro (ex.: Pendentes) continua aparecendo, mesmo depois de concluir a última tarefa, até recarregar a página ou trocar o filtro.

## Foto de perfil nas Demandas

No topo das Demandas, o ícone do hexágono é clicável: **Colocar minha foto** abre o seletor de imagem (`src/lib/data/profile-photo.ts`). A foto é recortada em quadrado e reduzida a 512 px (JPEG) no navegador e guardada no Storage privado em `<id da conta>/perfil/foto.jpg`; a mesma foto vale em todos os aparelhos. Passe o mouse sobre ela para trocar ou remover (✕). Só aparece no computador (o topo some no celular).

## Foto do cliente

Cada cliente pode ter uma foto no lugar das iniciais ("MD" etc.) no card e na ficha: na **ficha**, clique no ícone grande do topo para colocar ou trocar (o ✕, ao passar o mouse, tira). A imagem é recortada em quadrado (384 px, JPEG) e guardada no Storage privado em `<conta>/clientes/<id>/foto.jpg` (`src/lib/data/client-photos.ts`); os endereços temporários de todos os clientes vêm numa só chamada.

## Abas do projeto (Demandas)

As seis abas (Clientes, Calendário, Dossiês, Documentação, Reuniões, Demandas antigas) são cartões de vidro (`ex-card ex-glass card-sheen`) com a cor de cada uma: ícone-marca-d'água grande no canto, brilho no canto que acende ao passar o mouse, número grande na cor da aba (conta de 0 até o valor), entrada em cascata (`fin-rise`) e, na aba ativa, a borda de luz girando (`ai-border`) com pulso no ícone. No celular continuam sendo pílulas roláveis, sem a borda girando.

**Fundo das Demandas (`BgFx`)**: os fios pontilhados foram trocados por duas luzes suaves que derivam (`fin-aurora`) e dois fios de luz contínuos em gradiente (ciano→violeta) com uma partícula brilhante que percorre cada curva. Some no celular e respeita "reduzir movimento".
