# Backlog

## Como ler

- Níveis: **Épico** (E1), **Funcionalidade** (E1-F2), **História** (E1-F2-H3). Organização decidida pela PO; pode mudar se ela preferir.
- Todo item tem nome curto com verbo. O PR cita código e nome, e diz se é parcial.
- Status: a fazer, em andamento, em revisão, feita.
- PR: "1 PR" cabe em um PR só; "parte X de Y" será entregue em partes.
- Modelos: leve (tarefa simples), médio (tela e lógica comum), forte (arquitetura, segurança).
- Visual: seguir o protótipo da tela do dia (artefato Design).
- Ordem = prioridade, de cima para baixo. Os códigos não mudam quando a ordem muda; a ordem de construção do E1 está na tabela logo abaixo.
- **Custo em tokens (D19):** o limite real do projeto são os tokens, não as horas. Além do modelo, cada história declara custo relativo: baixo, médio ou alto. O `produto` preenche antes de a história começar (as tabelas da E1 já têm a coluna "Custo"; a E2 ainda não). Padrão onde faltar: modelo leve = baixo, médio = médio, forte = alto.
- **Regras para economizar tokens:**
  - Tarefas pequenas, uma por vez.
  - Modelo leve sempre que der conta.
  - O agente lê só os arquivos necessários e evita reler docs inteiros (usa trechos).
  - Revisões proporcionais ao risco (D20): cada história é marcada "fluxo enxuto" (uma só revisão) ou "fluxo completo" (8 passos). As tabelas da E1 já trazem a coluna "Fluxo"; onde faltar a marca, vale completo. E2, E3 e tudo que toca em dados, PIN ou segredos é sempre completo.
  - Se a tarefa estourar o custo previsto, parar, quebrar em duas e avisar a PO.
- **Critério padrão de testes (D37):** todo critério de aceite de história de código inclui, mesmo sem estar escrito, "tem teste automatizado" (criado pelo `qa`, na passada dele, como commit a mais no PR). O `produto` só dá o aceite se tiver. Exceção: PR só de definição ou infra, sem código.

## Épicos

| Código | Nome | Status |
|---|---|---|
| E1 | Ter a tela do dia funcionando | a fazer |
| E2 | Registrar a terapia no aparelho (dados sensíveis) | a fazer, esboçado (ver abaixo) |
| E3 | Entrar com Google e guardar na nuvem | a fazer, 27 histórias listadas (17/12), sem critérios; começa pelo portão E3-F0-H1 |
| E4 | Rotinas e repetição: rotinas que se repetem (D40) e, depois, tarefas que se repetem e repetições avançadas | a fazer, rotinas detalhadas (E4-F1, 9 histórias); E4-F2 com 10 histórias listadas, sem critérios |
| E5 | Usar sem internet (Talvez) | a fazer, detalhar depois |
| E6 | Ver o dia no Kindle (Talvez) | a fazer, detalhar depois |

## E1 Ter a tela do dia funcionando

### Ordem de construção do E1

Ordenada por valor no dia a dia e por dependência ("precisa de" = só dá para começar depois daquela história).

| Passo | História | Precisa de | Por que nesta posição |
|---|---|---|---|
| 1 | E1-F0-H2 Criar a base HTML, CSS, JS | nada | Tudo roda em cima disso. |
| 2 | E1-F0-H3 Escrever o guia de estilo | nada (pode andar junto com o passo 1) | As telas seguem o guia. |
| 3 | E1-F2-H4 Guardar tudo no navegador | passo 1 | Sem guardar, nada permanece. |
| 4 | E1-F1-H3 Navegar entre as abas | passo 1 | Esqueleto das telas; é leve. |
| 5 | E1-F2-H1 Criar tarefa com título, área e data | passos 3 e 4 | Primeiro valor: registrar um prazo. |
| 6 | E1-F1-H1 Ver atrasadas, hoje e amanhã | passo 5 | Maior dor: esquecer prazos. |
| 7 | E1-F1-H4 Ver as tarefas futuras | passo 6 | Enxergar datas distantes; tela nova, o `design` entra primeiro. |
| 8 | E1-F1-H5 Marcar como feita e editar nas Próximas (pedido da PO) | passos 7, 12 e 13 | Evita ir à tela Dia só para marcar ou corrigir uma tarefa futura. Marcar e editar já estão construídos e mergeados. |
| 9 | E1-F1-H6 Ver as tarefas feitas hoje na tela Dia | passos 7 e 12 | Bloco "Feitas hoje" (D28); o `design` entra primeiro (quadro Dia). Cria o campo `feitaEm`. |
| 10 | E1-F0-H4 Mostrar as datas por extenso de forma consistente (pedido da PO, 16/12, mudou: por extenso, não DD/MM/AAAA) | passos 6, 7 e 9 (corrige o que elas já mostram) | Vem antes do histórico, que mostra muitas datas: assim ele já nasce no formato certo. |
| 10A | E1-F1-H8 Tirar a data repetida dos cartões de Hoje e Amanhã (pedido da PO, 16/12, D36) | passo 10 | Pequena e de baixo risco; melhor antes do histórico, que reaproveita o cartão. |
| 11 | E1-F1-H7 Ver o histórico de tarefas feitas | passos 9 e 10 | Histórico completo de todas as feitas (pedido da PO, D28/D29); tela nova, o `design` entra primeiro. Usa o `feitaEm` do passo 9 e as datas do passo 10. |
| 12 | E1-F2-H2 Marcar tarefa como feita | passo 6 | Ver avanço. Já construída. |
| 13 | E1-F2-H3 Editar e apagar tarefa | passo 5 | Corrigir erros. Já construída. |
| 14 | E1-F2-H5 Exportar uma cópia dos dados | passos 3 e 5 (e 9, para a cópia já trazer o campo novo de "feita em") | Saída real contra perda de dados (D22); entra no fim do núcleo. |
| 15 | E1-F2-H6 Restaurar uma cópia dos dados (pedido da PO, 16/12; antecipada da ideia futura "importar cópia") | passo 14 | Sem restaurar, a cópia não protege: se o navegador apagar os dados, o arquivo não volta ao app. Vem logo depois da exportação. |
| 15A | E1-F0-H5 Criar os testes automatizados (pedido da PO, 16/12, D35) | passos 3, 10, 14 e 15 (testa o que eles construíram) | Vem antes das áreas e das rotinas (E4): as rotinas vão mexer em dados e na cópia (exportar e restaurar), e o teste automático avisa na hora se algo que já funciona quebrar. Depois dela, `dev` e `qa` rodam os testes a cada PR. |
| 16 | E1-F3-H2 Escolher e renomear as áreas | passo 5 | Antes disso as áreas iniciais (faculdade, trabalho, casa) já servem. |
| 17 | E1-F3-H1 Ver as tarefas de uma área | passos 5 e 16 | Visão por área. |
| 18 | E1-F4-H2 Mostrar um convite para instalar o app | passo 1 | Deixa o uso diário a um toque; o app já está instalado no celular dela, então só falta o convite (PO, 16/12). Ícone provisório mantido (D42). |
| 19 | E1-F4-H1 Ver o progresso do dia ("2 de 5 feitas") | passos 12 e 9 | Hábito; por último na E1. Conta só tarefas; passa a contar rotinas quando a E4 chegar (E4-F1-H4). |

Nota: os passos 15A (testes) e 10A (data repetida) entraram em 16/12 a pedido da PO. Os passos 8, 9, 10 e 11 (H5, H6, F0-H4, H7) vêm logo depois das Próximas, como pediu a PO. Os passos 12 e 13 (marcar, editar) já estão prontos e mergeados.

Correção de 16/12 (D40): as ROTINAS saem da E1 e entram na E4, "junto com a repetição, no fim", como a PO disse (ela já tinha dito que a rotina podia ficar para depois). A leitura anterior ("rotinas por último dentro da E1") estava errada e inchou a E1. As histórias de rotina estão na E4-F1 (mapa de códigos na seção "E4-F1", abaixo). O que já foi decidido sobre COMO a rotina funciona (D40) continua valendo.

Núcleo útil (passos 1 a 15A): já resolve "esquecer prazos" e protege os dados (exportar e restaurar). O resto refina.

### Pronto da etapa 1 (critério de saída)

A etapa 1 está pronta quando todos os itens abaixo forem verdadeiros:
- [ ] Todas as histórias do E1 estão "feitas" (aceite de negócio dado). As rotinas não fazem parte da E1: ficam na E4 (D40).
- [ ] O app está publicado e instalado no celular da usuária.
- [ ] Ela usou por pelo menos 5 dias seguidos, registrando e marcando tarefas reais, sem perder dados ao fechar e reabrir.
- [ ] Ela não encontrou erro que a impeça de usar; o que sobrar vira item novo no backlog.
- [ ] Nenhum segredo no repositório e aviso "dados só neste aparelho" visível.

### Estimativa de tempo (é estimativa, não promessa)

Base (D17): nos próximos 10 dias (férias) a PO tem 5h por dia ou mais; fora das férias, no máximo 2h por dia. Cada história de 1 PR leva em média 1h30 a 2h, contando revisão e testes. Depois da correção de 16/12 (rotinas na E4), a E1 tem 23 histórias, ou cerca de 34 a 39h (na contagem com rotinas eram 48 a 55h; antes da D40, 41 a 46h). As estimativas de cada história continuam como estavam (a E1-F0-H4 cerca de 1h a 1h30; a E1-F2-H6 cerca de 2h; a E1-F0-H5, testes, cerca de 2h; a E1-F1-H8 cerca de 1h).
- Núcleo útil (passos 1 a 15A): cerca de 28 a 30h, ou 6 dias de férias (14 a 15 dias de 2h). Não muda.
- Passos 16 a 19 (áreas, tarefas por área, instalar, progresso do dia): cerca de 6 a 7h.
- Etapa 1 inteira: cerca de 34 a 39h, ou 7 a 8 dias de férias (17 a 20 dias de 2h), mais 5 dias de uso real para o critério de saída.
- Nas férias (50h ou mais em 10 dias) a etapa 1 inteira agora cabe, com folga de 2 a 3 dias para imprevistos ou para começar a E2 (D18, reavaliar pela D21), e os 5 dias de uso real da E1 correm em paralelo. Atenção (D19): se os tokens acabarem antes das horas, estes prazos andam para frente; vale o custo em tokens de cada história, não só as horas.
- E4, bloco das rotinas (8 histórias, D40): cerca de 14 a 16h (dados 2 a 3h, criar 2h, lista 1h30 a 2h, ver e Fui 2h, pular 1h30, atrasadas 1h30 a 2h, editar 2h, apagar 1h), fora da conta da E1. A repetição de tarefas e as repetições avançadas da E4 ainda não foram estimadas.

### E1-F0 Montar a base do projeto

| Código | Nome | PR | Agente / modelo | Status | Fluxo | Custo |
|---|---|---|---|---|---|---|
| E1-F0-H1 | Definir a estrutura de pastas e como guardar os dados no navegador | sem código, vira decisão registrada (D10 em `docs/decisoes.md`) | arquiteto / forte | feita | completo (já feita) | alto |
| E1-F0-H2 | Criar a base HTML, CSS, JS (pasta `app/`, manifesto e `sw.js` mínimo; o `.gitignore` já existe) | 1 PR | dev / leve | feita | completo | baixo |
| E1-F0-H3 | Escrever o guia de estilo a partir do protótipo | 1 PR | design / médio | feita | enxuto | médio |
| E1-F0-H4 | Mostrar as datas por extenso de forma consistente (pedido da PO, 16/12; precisa de E1-F2-H4, E1-F1-H1, E1-F1-H4, E1-F1-H6; vem antes de E1-F1-H7) | 1 PR | dev / médio (formatação e validação de datas) e frontend / médio (telas); `arquiteto` só confere que o dado guardado não muda | em revisão | enxuto (só exibição; dado guardado e formulários não mudam) | baixo a médio |
| E1-F0-H5 | Criar os testes automatizados (ver D35; precisa de E1-F2-H4, E1-F0-H4, E1-F2-H5, E1-F2-H6) | 1 PR | qa / médio (escreve os testes; `dev` apoia só com o comando único e o README de testes) | a fazer | completo (testa leitura, gravação e cópia dos dados; não altera o app) | médio |

Critérios de aceite:
- [ ] Estrutura e formato dos dados registrados em documento curto.
- [ ] Existe `.gitignore` com `.env` e nada de segredo no repositório.
- [ ] Abrir a página mostra uma tela em branco com o estilo base (cores, fontes, espaçamentos do protótipo).
- [ ] Guia de estilo lista cores, tamanhos de toque e etiquetas/ícones por área.

História H4 (nome: "Mostrar as datas por extenso de forma consistente"): Como usuária, quero ver toda data escrita por extenso, do mesmo jeito em todas as telas, para ler as datas sem misturar formatos. Motivo (PO, 16/12): hoje o cabeçalho está por extenso e os cartões em DD/MM/AAAA. O app continua usando o relógio do aparelho (decisão da PO, 16/12: no futuro público, cada pessoa usa o seu fuso).
- [ ] Regra única: data por extenso, ex.: "17 de dezembro"; o ano só aparece se não for o atual (ex.: "17 de dezembro de 2027").
- [ ] Cartões das tarefas (Dia, Próximas, Feitas hoje): data por extenso pela regra única; nenhuma data em DD/MM/AAAA sobra na tela.
- [ ] Títulos de grupo (Próximas e histórico H7): com dia da semana, ex.: "Quinta-feira, 17 de dezembro".
- [ ] Cabeçalho da tela Dia: continua por extenso, no mesmo padrão.
- [ ] Bloco "Atrasadas": "Atrasada, ontem" ou "Atrasada, 12 de dezembro".
- [ ] Bloco Próximas e tela Próximas: datas por extenso pela regra única.
- [ ] "Feitas hoje": a data da tarefa por extenso; a hora ("Feita às 14:30") segue em 24 horas.
- [ ] Histórico (H7): grupos "Hoje", "Ontem" e "Segunda-feira, 14 de dezembro"; cartões com a data por extenso.
- [ ] "Hoje", "Amanhã" e "Ontem" continuam como palavras quando for o caso.
- [ ] Formulários Nova e Editar: a data mostrada ao usuário segue a regra por extenso onde houver texto de data (ex.: confirmações e avisos); data inválida (ex.: 31/02/2026) não salva e avisa em texto simples. O jeito de preencher o campo está pendente (abaixo).
- [ ] O que já está guardado não se perde nem muda de dia: tarefas antigas aparecem com a mesma data, só escrita por extenso.
- [ ] "Hoje", "amanhã" e "ontem" continuam funcionando onde já existem, pelo relógio do aparelho.
- [ ] A hora de "Feitas hoje" (ex.: "Feita às 14:30") continua no relógio do aparelho, em 24 horas; o `feitaEm` guardado não muda.
- [ ] A tarefa só guarda o dia (sem hora); só o momento de conclusão guarda hora (já é assim; nada muda no dado guardado).
- [ ] Nada novo é enviado para a internet; nenhum dado de terapia é tocado.
- [ ] Testes cobrem a formatação, a data inválida (31/02) e tarefas antigas com a mesma data.
- Fora desta história: fixar horário de Brasília ou escolher fuso (decisão da PO: segue o relógio do aparelho).
- Decidido pela PO (16/12): o campo de data dos formulários Nova e Editar **não muda**: continua o calendário nativo, que segue o idioma do aparelho (no celular em português já aparece DD/MM/AAAA; o "mm/dd/yyyy" visto no computador era o Chrome em inglês). Nenhum critério de campo digitado.
- Decidido pela PO (16/12, D36): a data repetida nos cartões de Hoje e Amanhã sai. Virou a história pequena E1-F1-H8 (abaixo). Esta história (H4) não muda por isso.
- Custo baixo a médio: toca em várias telas, mas sem cálculo de fuso; deve caber em 1 PR.

História H5 (nome: "Criar os testes automatizados"): Como usuária, quero que o projeto confira sozinho se o que já funciona continua funcionando, para não descobrir um defeito só depois de perder dados ou ver uma data errada. Motivo (PO, 16/12): ela achava que os testes já existiam; até aqui eram feitos à mão, fora do repositório.
- Fluxo COMPLETO e custo médio (1 PR, cerca de 2h). Posição: logo depois de restaurar a cópia (passo 15A), antes das rotinas, porque as rotinas vão mexer em dados e na cópia; assim já nascem protegidas. Dono: `qa` (D37), com o `dev` apoiando só na parte técnica (comando único e README). Dependências: datas (E1-F0-H4), armazenamento (E1-F2-H4), exportar (E1-F2-H5) e restaurar (E1-F2-H6, que traz `validar-copia.js`).
- Base: os scripts já escritos pelo `frontend`/`qa` (ex.: `unit.mjs`, com `localStorage` falso) devem ser reaproveitados e passar para o repositório (pasta `testes/`). O `qa` escreve e mantém os casos; o `dev` entrega o comando único e o README.
- [ ] Um único comando, descrito no README (ex.: `node --test testes/`), roda todos os testes e mostra no fim "tudo passou" ou o que falhou. Sem instalar nada: só Node nativo, sem npm pesado nem build (se precisar de algo extra, o `arquiteto` decide e a PO é avisada).
- [ ] Datas: formatação por extenso (`formatarParaExibir`, com e sem ano atual), data inválida (ex.: 31/02) recusada e limites de datas aceitas (D25: de 2020 a 10 anos para frente).
- [ ] Cópia (`validar-copia.js`): cópia válida aceita; arquivo quebrado recusado; arquivo hostil (campos extras, `__proto__`, terapia, área inexistente, textos enormes) recusado ou limpo; ida e volta (exportar e depois restaurar devolve os mesmos dados).
- [ ] Repositório e armazenamento: tudo ou nada (se a gravação falha no meio, os dados antigos continuam intactos); dados permanecem ao reler; tarefa antiga sem `feitaEm` continua lida.
- [ ] Os testes não tocam em dados reais (usam um armazenamento falso) e não enviam nada para a internet.
- [ ] Prova de que funcionam: ao quebrar de propósito uma regra (ex.: aceitar 31/02), pelo menos um teste falha.
- [ ] O `CLAUDE.md`, o `dev.md` e o `frontend.md` mandam rodar os testes antes de abrir ou atualizar cada PR, e o `qa` a criar os testes e rodar a suíte inteira na sua passada (regra do projeto: D35 e D37; já registrada nesses arquivos).
- [ ] Tem uma frase no README sobre quando rodar e como ler o resultado, em linguagem simples.
- Fora desta história: testes de tela no navegador (clicar e ver), publicação automática (CI) e medidor de cobertura. Ficam como ideia futura, só com ok da PO.
- Para a PO: isto não muda nada do que você vê no app; é uma rede de proteção. Se algum PR futuro falhar nos testes, ele volta a quem implementou antes de chegar a você.
- Nota: o histórico (E1-F1-H7) deve nascer já usando o formato desta história; o texto "Segunda-feira, 14 de dezembro" dos critérios da H7 já está por extenso e segue a mesma regra.

### E1-F2 Cadastrar e marcar tarefas

| Código | Nome | PR | Agente / modelo | Status | Precisa de | Fluxo | Custo |
|---|---|---|---|---|---|---|---|
| E1-F2-H4 | Guardar tudo no navegador (`repositorio.js` + `armazenamento-local.js`, ver D10) | 1 PR | dev / médio | feita | E1-F0-H2 | completo | médio |
| E1-F2-H1 | Criar tarefa com título, área e data | 1 PR | frontend / médio | feita | E1-F2-H4, E1-F1-H3 | completo | médio |
| E1-F2-H2 | Marcar tarefa como feita | 1 PR | frontend / leve | feita | E1-F1-H1 | completo | baixo |
| E1-F2-H3 | Editar e apagar tarefa | 1 PR | frontend / médio | feita | E1-F2-H1 | completo | médio |
| E1-F2-H5 | Exportar uma cópia dos dados (ver D22) | 1 PR | frontend / médio | em revisão | E1-F2-H4 e pelo menos uma tela que crie tarefas (E1-F2-H1) | completo (lê e gera arquivo com todos os dados) | médio |
| E1-F2-H6 | Restaurar uma cópia dos dados (pedido da PO, 16/12) | 1 PR | arquiteto / forte (validação e troca "tudo ou nada"), depois frontend / médio; `seguranca` revisa | em revisão | E1-F2-H5 (usa o mesmo formato de arquivo, D33) | completo (grava dados e lê arquivo externo não confiável) | médio |

#### Histórias novas: dados que o app não conseguiu abrir (D91; criadas no aceite de 30/12)

| Código | Nome | PR | Agente / modelo | Status | Precisa de | Fluxo | Custo |
|---|---|---|---|---|---|---|---|
| E1-F2-H7 | Avisar na tela por que o app abriu vazio | 1 PR | design / médio (texto e quadro no artefato, antes), depois frontend / médio | a fazer (obrigatória antes de qualquer mudança para `versao: 2`, D91) | E1-F2-H4 | completo (dados) | baixo a médio |
| E1-F2-H8 | Baixar os dados que o app não conseguiu abrir | 1 PR | arquiteto / forte (formato do arquivo), depois frontend / médio; `seguranca` revisa | a fazer (logo após a H7) | E1-F2-H7 | completo (dados e arquivo) | médio |

História H7: Como usuária, quero saber por que o app abriu vazio, para não achar que perdi tudo.
- [ ] Dados ilegíveis, dados de versão mais nova e falha de leitura mostram, cada um, um aviso em linguagem simples, dizendo se o original foi preservado (sem prometer o que não aconteceu).
- [ ] Nesses casos não aparecem "Ainda não há tarefas" nem "Libere espaço no aparelho" como explicação.
- [ ] Com os dados normais, nenhum aviso aparece; o aviso não grava nem apaga nada.
- [ ] Tem teste automatizado.

História H8: Como usuária, quero baixar os dados que o app não conseguiu abrir, para poder recuperá-los depois.
- [ ] No aviso da H7 há um botão (48px) que baixa o texto original, sem alterá-lo, com a data no nome.
- [ ] Baixar não grava, não apaga e não envia nada para a internet.
- [ ] O arquivo não inclui nada da terapia.
- [ ] A tela diz com honestidade o que dá para fazer com o arquivo (ele pode não servir para "Restaurar cópia").
- [ ] Tem teste automatizado.

História H4: Como usuária, quero que meus dados fiquem salvos, para não perder ao fechar a página.
- [ ] Dados permanecem após fechar e reabrir.
- [ ] Aviso curto na tela: os dados ficam só neste aparelho nesta etapa.
- [ ] Datas calculadas pelo dia local (conferir virada de dia).

História H1: Como usuária, quero criar uma tarefa em poucos toques, para registrar um prazo na hora.
- [ ] Campos: título, área, data e observação opcional.
- [ ] Não salva sem título e sem data.
- [ ] Tarefa nova aparece na tela do dia se vence hoje ou amanhã.

História H2: Como usuária, quero marcar como feita direto na tela do dia, para ver meu avanço.
- [ ] Um toque na caixa marca e desmarca.
- [ ] O estado permanece após recarregar.

História H3:
- [ ] Dá para mudar qualquer campo e apagar.
- [ ] Apagar pede confirmação.

História H5: Como usuária, quero baixar uma cópia dos meus dados, para não perder tudo se o navegador for limpo.
- [ ] Botão simples e acessível (alvo de toque de 48px) que baixa um arquivo.
- [ ] O arquivo traz todas as áreas, tarefas e rotinas.
- [ ] O nome do arquivo leva a data (ex.: `minha-rotina-2026-12-15.json`).
- [ ] Nenhum dado de terapia nesta etapa.
- [ ] Mensagem de confirmação após baixar.
- [ ] Nada é enviado para a internet.
- Ressalva para o `seguranca`: quando a E2 existir, a cópia que incluir terapia deve ser cifrada (nunca em texto aberto); revisar antes de incluir terapia.
- "Importar cópia" deixou de ser ideia futura: a PO apontou que exportar sem importar não protege (se o navegador apagar os dados, ela tem o arquivo e não consegue recolocá-lo no app). Virou a história E1-F2-H6, logo abaixo.

História H6 (nome: "Restaurar uma cópia dos dados"): Como usuária, quero recolocar no app uma cópia que baixei, para recuperar meus dados se o navegador for limpo ou se eu trocar de aparelho.
- [ ] Botão "Restaurar cópia" no bloco "Meus dados" (fim da tela Dia), junto de "Baixar cópia dos meus dados"; alvo de toque de 48px.
- [ ] Ao tocar, ela escolhe um arquivo `.json` no próprio aparelho.
- [ ] O app valida o arquivo antes de qualquer coisa: formato, versão e tipos dos campos (mesma regra do armazenamento, D33).
- [ ] Arquivo inválido, quebrado ou de outra origem (não é cópia deste app) é recusado com mensagem calma, sem culpa, e nada muda nos dados do aparelho.
- [ ] Arquivo de versão mais nova que a do app é recusado, com explicação simples ("esta cópia é de uma versão mais nova do app; atualize o app e tente de novo").
- [ ] Arquivo válido: o app mostra um resumo ("X tarefas, Y rotinas, cópia de 15 de dezembro de 2026", data por extenso, regra da E1-F0-H4) e pede confirmação antes de mudar qualquer coisa.
- [ ] Comportamento recomendado: **substitui** tudo que está no aparelho. O aviso de confirmação diz com clareza o que se perde ("as tarefas e rotinas de agora serão trocadas pelas da cópia"), e há "Cancelar".
- [ ] Depois de restaurar, as telas Dia, Próximas e histórico mostram os dados da cópia, sem precisar recarregar a página à mão.
- [ ] Tudo ou nada: se algo falhar no meio, os dados anteriores continuam intactos (nunca ficam pela metade); a mensagem avisa que nada foi alterado.
- [ ] Nada é enviado à internet; o arquivo é lido só no aparelho.
- [ ] Nenhum dado de terapia nesta etapa (a cópia não traz terapia; se o arquivo trouxer, é ignorado ou recusado, decisão do `arquiteto`).
- [ ] Testes cobrem: arquivo válido, arquivo quebrado, arquivo de outra origem, versão mais nova, falha no meio (dados antigos preservados) e cancelamento.
- Fluxo COMPLETO: grava dados e lê arquivo externo não confiável; `arquiteto` e `seguranca` revisam (tratar o arquivo como entrada não confiável: tipos, tamanhos, textos). Custo médio.
- Limite: esta história restaura num aparelho de cada vez. Manter dois aparelhos em dia sozinho (celular e computador) continua sendo a sincronização da E3 (nuvem); até lá, é preciso baixar num aparelho e restaurar no outro, manualmente.
- Pergunta de negócio para a PO (ABERTA, não decidida): ao restaurar, **substituir tudo** (recomendado: simples, previsível, sem tarefas duplicadas) ou **mesclar** com o que já existe (mais complexo: exige decidir o que fazer com tarefas repetidas ou alteradas dos dois lados)? Os critérios acima assumem "substituir" até ela responder.

### E1-F1 Ver o dia

| Código | Nome | PR | Agente / modelo | Status | Precisa de | Fluxo | Custo |
|---|---|---|---|---|---|---|---|
| E1-F1-H3 | Navegar entre as abas Dia, Áreas, Terapia e Nova | 1 PR | frontend / leve | feita | E1-F0-H2 | enxuto | baixo |
| E1-F1-H1 | Ver atrasadas, hoje e amanhã | 1 PR | frontend / médio | feita | E1-F2-H1 | enxuto | médio |
| E1-F1-H4 | Ver as tarefas futuras (tela nova: `design` primeiro, a tela entra no artefato antes de implementar) | 1 PR | design / médio, depois frontend / médio | em revisão | E1-F1-H1 | enxuto (só lê dados) | médio |
| E1-F1-H5 | Marcar como feita e editar nas Próximas (pedido da PO; o `design` atualiza antes os quadros Próximas no artefato) | 1 PR | frontend / médio | em revisão | E1-F1-H4, E1-F2-H3 | completo (grava dados) | baixo a médio |
| E1-F1-H6 | Ver as tarefas feitas hoje na tela Dia (bloco novo: `design` primeiro, entra no artefato, quadro Dia, antes de implementar; muda o modelo de dados, `arquiteto` decide) | 1 PR | design / médio, arquiteto / forte, depois frontend / médio | em revisão | E1-F1-H4, E1-F2-H2 | completo (pode mudar o modelo de dados: arquiteto + segurança) | médio |
| E1-F1-H7 | Ver o histórico de tarefas feitas (tela nova: `design` primeiro, entra no artefato antes de implementar; depende do campo `feitaEm`, criado na E1-F1-H6) | 1 PR | design / médio, depois frontend / médio (arquiteto / forte decide a paginação e as tarefas sem data) | em revisão | E1-F1-H6 | completo (depende de `feitaEm`, dado guardado) | médio |
| E1-F1-H8 | Tirar a data repetida dos cartões de Hoje e Amanhã (pedido da PO, D36) | 1 PR | frontend / leve (sem tela nova: `design` só confere o resultado) | a fazer | E1-F0-H4 | enxuto (só muda o que aparece; não toca em dados) | baixo |
| E1-F1-H9 | Mostrar "Tudo feito por hoje" quando as tarefas de hoje acabam (ponta solta do aceite da H8, `produto`) | 1 PR | frontend / leve | a fazer | E1-F1-H6, E1-F1-H8 | enxuto (só muda um texto; não toca em dados) | baixo |

História H3: Como usuária, quero trocar entre as abas, para chegar rápido ao que preciso.
- [ ] Abas Dia, Áreas, Terapia e Nova visíveis e tocáveis com o polegar.
- [ ] A aba Terapia mostra só um aviso "em breve" (a terapia é a E2).
- [ ] O app abre na aba Dia.

História H1: Como usuária, quero ver o que está atrasado, o que vence hoje e amanhã de todas as áreas, para não esquecer prazos.
- [ ] Tarefas atrasadas (data anterior a hoje e não feitas) aparecem num bloco "Atrasadas" no topo, da mais antiga para a mais nova, com a data em destaque sem usar vermelho; o bloco some quando não há nenhuma.
- [ ] Hoje e amanhã aparecem em blocos separados.
- [ ] Cada cartão mostra título, área (etiqueta, ícone e barra) e data.
- [ ] Tarefas feitas aparecem marcadas.
- [ ] Sem tarefas, aparece uma mensagem simples ("Nada para hoje").
- [ ] (Mudança de escopo da PO) Tarefas atrasadas (data antes de hoje e não feitas) aparecem num bloco "Atrasadas" no topo, antes de Hoje, só quando houver alguma (sem mensagem de vazio). Cada cartão mostra "Atrasada, ontem" ou "Atrasada, 12 de dezembro", em marrom #8A5A12 com ícone e texto (sem vermelho). A mais antiga vem primeiro. Atrasadas já feitas não aparecem.
- Fora desta história: ver tarefas futuras além de amanhã (será outra história, com tela própria).
- [ ] Funciona no celular, sem rolagem lateral.

História H4: Como usuária, quero ver tarefas de datas mais distantes, para saber o que vem pela frente além de amanhã.
- [ ] Uma tela "Próximas", aberta a partir da tela do dia, lista as tarefas não feitas com data depois de amanhã, agrupadas por data, da mais próxima para a mais distante.
- [ ] Cada cartão mostra título, área (etiqueta, ícone e barra) e data.
- [ ] Alcança qualquer data dentro do limite aceito (de 2020 até 10 anos para frente, D25).
- [ ] Sem tarefas futuras, aparece uma mensagem simples ("Nenhuma tarefa futura").
- [ ] Funciona no celular, sem rolagem lateral.
- [ ] Continua legível e fluida com muitas tarefas.
- [ ] Só lê dados; não grava nada.
- Passo do `design` primeiro: a tela entra no artefato do protótipo antes de implementar.
- Decisão A (D28, PO): ao marcar uma tarefa como feita em Próximas, ela some da lista, com Desfazer (como na tela Dia), e passa a aparecer no bloco "Feitas hoje" da tela Dia (E1-F1-H6). Vale a partir do momento em que Próximas permitir marcar; o critério "só lê dados" acima vale para a primeira versão da tela.

- Nota: a H4 continua só de leitura; marcar e editar ficam na H5.

História H5: Como usuária, quero marcar como feita e editar as tarefas direto na tela Próximas, para não precisar ir à tela do dia só para isso.
- Passo do `design` primeiro: atualizar os quadros Próximas no artefato (cartão com caixa de marcar e título tocável) antes de construir.
- [ ] A caixa redonda marca e desmarca, como na tela Dia.
- [ ] Tocar no título abre a mesma folha de edição (editar e apagar, com confirmação ao apagar).
- [ ] Ao marcar, a tarefa feita some da lista Próximas e aparece "Desfazer" por alguns segundos (decidido em D28).
- [ ] Mudar a data para hoje, amanhã ou atrasada tira a tarefa das Próximas e ela aparece na tela Dia.
- [ ] Sem mais tarefas futuras, a mensagem "Nenhuma tarefa futura" aparece (estado vazio atualiza).
- [ ] Teclado e leitor de tela funcionam como na tela Dia.
- [ ] Reaproveita o cartão e a folha de edição existentes (sem criar componente novo).
- [ ] As mudanças permanecem após recarregar.
- Decidido (D28): a tarefa marcada nas Próximas some da lista, com "Desfazer", e passa a aparecer em "Feitas hoje" (H6).

História H6 (nome: "Ver as tarefas feitas hoje na tela Dia"): Como usuária, quero ver num bloco o que já fiz hoje, para sentir avanço e corrigir um engano.
- [ ] Um bloco "Feitas hoje" no fim da tela Dia (depois de Amanhã e antes do botão "Ver próximas tarefas") lista as tarefas marcadas como feitas hoje, a mais recente primeiro.
- [ ] Cada cartão mostra título, área (etiqueta, ícone e barra) e a hora em que foi feita (ou, se o `design` preferir, só a ordem).
- [ ] O bloco só aparece se houver alguma feita hoje (sem mensagem de vazio).
- [ ] Na virada do dia o bloco esvazia: as de ontem não aparecem.
- [ ] A caixa vem marcada; tocar nela desmarca, com Desfazer, e devolve a tarefa ao bloco de origem (Atrasadas, Hoje, Amanhã ou Próximas, conforme a data).
- [ ] Funciona no celular, sem rolagem lateral.
- [ ] Editar e apagar a partir deste bloco: fora da primeira versão (D29).
- Nota técnica para o `arquiteto`: hoje a tarefa não guarda QUANDO foi marcada como feita (só `atualizadaEm`). Para saber que foi feita HOJE é preciso um campo novo (ex.: `feitaEm`), o que muda o modelo de dados (D10): fluxo COMPLETO (`arquiteto` + `seguranca`), custo médio. Pensar nas tarefas já feitas antes do campo existir (sem data de conclusão: não aparecem no bloco) e na exportação (E1-F2-H5). Dia local, como em D10.
- Passo do `design` primeiro: o bloco entra no artefato, quadro Dia, antes de implementar.
- Decidido (D31, PO): a tarefa feita sai do bloco de origem (inclusive Hoje) e vai para "Feitas hoje". Contador "X de Y": X = feitas hoje com data de hoje; Y = X + pendentes de Hoje. Campo `feitaEm`: D30.
- O histórico completo de tarefas feitas de dias anteriores deixou de ser ideia futura: a PO pediu e virou a história E1-F1-H7 (abaixo).
- Decidido pela PO (16/12): na primeira versão basta ver e desmarcar (editar e apagar ficam fora; D29).

História H7 (nome: "Ver o histórico de tarefas feitas"): Como usuária, quero ver todas as tarefas que já fiz, de todo o tempo, para lembrar o que concluí e corrigir um engano.
- [ ] Na tela Dia, um botão-linha "Ver tarefas feitas", ao lado ou abaixo de "Ver próximas tarefas", abre a tela do histórico.
- [ ] A lista mostra as tarefas feitas da mais recente para a mais antiga, agrupadas pelo dia em que foram feitas: "Hoje", "Ontem", "Segunda-feira, 14 de dezembro"; com o ano quando não for o atual (ex.: "Segunda-feira, 14 de dezembro de 2026" só se não for este ano).
- [ ] Cada cartão mostra título, área (etiqueta, ícone e barra) e a data da tarefa por extenso (regra da E1-F0-H4).
- [ ] A caixa vem marcada; tocar nela desmarca, com Desfazer, e a tarefa volta às listas normais (Atrasadas, Hoje, Amanhã ou Próximas, conforme a data); some do histórico.
- [ ] Sem tarefas feitas, aparece "Nenhuma tarefa feita ainda."
- [ ] Funciona no celular, sem rolagem lateral.
- [ ] Continua fluida com centenas de tarefas. Decisão técnica do `arquiteto`: mostrar os grupos mais recentes e um botão "Mostrar mais" se ficar lenta.
- [ ] Tarefas feitas antes de existir o campo `feitaEm` aparecem num grupo final "Sem data de conclusão" (proposta inicial). Pergunta ao `arquiteto`: há alternativa melhor, como usar `atualizadaEm` como data aproximada?
- [ ] Editar e apagar a partir desta tela: fora da primeira versão (D29).
- Fluxo completo: depende do `feitaEm` (dados guardados, E1-F1-H6) e pode mexer na leitura dos dados; `seguranca` revisa. Custo médio.
- Passo do `design` primeiro: a tela nova entra no artefato antes de implementar.

História H8 (nome: "Tirar a data repetida dos cartões de Hoje e Amanhã"): Como usuária, quero que o cartão não repita a data que o título do bloco já diz, para a tela ficar mais limpa.
- [ ] Nos blocos "Hoje" e "Amanhã" (tela Dia), o cartão mostra título e área, sem a data.
- [ ] Onde o bloco não diz a data, o cartão continua mostrando: Atrasadas, Feitas hoje, Próximas (inclusive os blocos por data, se o título do grupo não a trouxer) e histórico.
- [ ] Os cartões de Hoje e Amanhã continuam com a mesma altura mínima de toque (48px) e sem pular de lugar.
- [ ] Marcar, desmarcar e editar continuam funcionando como antes; nada muda nos dados guardados.
- [ ] Funciona no celular, sem rolagem lateral; leitor de tela continua lendo título e área.
- Fluxo enxuto (uma só revisão), custo baixo. Em dúvida sobre algum bloco, o `produto` decide (pequeno).

História H9 (nome: "Mostrar 'Tudo feito por hoje' quando as tarefas de hoje acabam"): Como usuária, quero ver uma mensagem de conclusão quando termino tudo de hoje, para não achar que o dia estava vazio.
- [ ] Se o bloco Hoje não tem pendentes e há alguma tarefa em "Feitas hoje", o bloco Hoje mostra "Tudo feito por hoje." no lugar de "Nada para hoje."
- [ ] Se não há pendentes nem feitas hoje, continua "Nada para hoje."
- [ ] Ao desmarcar uma feita, a mensagem some e a tarefa volta ao bloco; funciona no celular, sem rolagem lateral.
- [ ] Tem teste automatizado.
- Origem: observação do `qa` no PR da H8 (efeito da D31). Pequena, decidida pelo `produto`; ordem: logo depois da H8.
- Ponta solta do aceite (`produto`, PR 41): a regra da H9 olha só "Hoje sem pendentes + algo em Feitas hoje". Duas consequências, aceitas por enquanto: (a) se a usuária marcar só uma tarefa atrasada ou de amanhã/próximas, Hoje mostra "Tudo feito por hoje." mesmo sem ter tido nada marcado para hoje; (b) se ainda há atrasadas pendentes, a mensagem aparece em Hoje e o bloco Atrasadas continua visível acima. Quando entrar o contador "X de Y" (E1-F4-H1, D31), a mensagem deve concordar com ele: mostrar "Tudo feito por hoje." só quando Y > 0 e X = Y (Y conta só as tarefas com data de hoje). Anotado nos critérios da E1-F4-H1 como "mensagem de Hoje e contador não podem se contradizer": a E1-F4-H1 passa a decidir a mensagem pela mesma contagem (decidido pelo `produto`, resolve (a)).

### E1-F3 Organizar por áreas

| Código | Nome | PR | Agente / modelo | Status | Precisa de | Fluxo | Custo |
|---|---|---|---|---|---|---|---|
| E1-F3-H2 | Escolher e renomear as áreas | 1 PR | frontend / médio | feita (PR 44) | E1-F2-H1 | completo | médio |
| E1-F3-H3 | Mostrar os nomes das áreas sempre do mesmo jeito (ponta solta do aceite da H2, `produto`) | 1 PR | frontend / leve | feita (commit direto na main + PR 46) | E1-F3-H2 | enxuto (só exibição; não muda o dado guardado) | baixo |
| E1-F3-H4 | Mostrar nas fichas de área o nome como foi escrito (ponta solta do aceite da H3, `produto`, PR 46) | 1 PR | frontend / leve | feita (PR 48) | E1-F3-H3 | enxuto (só exibição) | baixo |
| E1-F3-H1 | Ver as tarefas de uma área (tela nova: `design` primeiro, entra no artefato antes de implementar) | 1 PR | design / médio, depois frontend / médio | em revisão (PR 50; aceite do `produto` recomendado; PO escolheu a opção A, só ver) | E1-F2-H1, E1-F3-H2, E1-F3-H3 | enxuto (só lê dados) | médio |
| E1-F3-H5 | Marcar como feita e editar na tela da área (ponta solta do aceite da H1, `produto`; só entra se a PO sentir falta no uso) | 1 PR | frontend / médio | a fazer (baixa prioridade, depois da E1-F4-H2) | E1-F3-H1, E1-F1-H5 | completo (grava dados) | médio |
| E1-F3-H6 | Filtrar o histórico de feitas pela área (ponta solta do aceite da H1, `produto`) | 1 PR | frontend / leve | a fazer (baixa prioridade, só se a PO estranhar) | E1-F3-H1, E1-F1-H7 | enxuto (só lê dados) | baixo |

- [ ] Áreas iniciais (confirmado pela PO, D11): faculdade, trabalho, casa; todas configuráveis.
- [ ] A aba Áreas lista tarefas por área, com pendentes primeiro.
- [ ] Dá para criar, renomear e remover área.
- [ ] Remover uma área **com tarefas** pergunta o que fazer com elas (D24): "remover a área e manter as tarefas" (ficam em "Sem área" e continuam na tela do dia) ou "remover a área e apagar as tarefas" (avisa que não dá para desfazer), mais "Cancelar". Área sem tarefas remove direto.
- [ ] Existe o grupo "Sem área" para tarefas órfãs, sempre com nome e ícone próprios; ele não pode ser removido.
- [ ] Cada área mantém etiqueta, ícone e cor.
- Ponta solta do aceite da E1-F3-H2 (`produto`, PR 44), decidida sem perguntar à PO por ser pequena e reversível:
  - **E1-F3-H3, Mostrar os nomes das áreas sempre do mesmo jeito**: Como usuária, quero ver o nome de cada área escrito igual em todas as telas, para o app parecer arrumado. Critérios: [ ] faculdade, trabalho e casa aparecem com inicial maiúscula tanto em Gerenciar áreas quanto nos chips e cartões; [ ] nome que a usuária digitar aparece como ela escreveu; [ ] o dado guardado e a cópia dos dados não mudam (só a exibição); [ ] ao tentar usar "Sem área" como nome, o aviso diz que o nome é reservado, em vez de "Já existe uma área com esse nome."; [ ] funciona no celular; [ ] tem teste automatizado. Entra antes da E1-F3-H1 para a visão por área já nascer com os nomes certos.
  - **Aba Áreas "Em construção"**: aceita como estava planejado. Quem cria uma área já a vê nos chips da aba Nova e na Gerenciar; a lista de tarefas por área vem na E1-F3-H1 (próxima). Não vira história nova; só não deve ficar muito tempo parada: a H1 é a próxima da fila.
- Ponta solta do aceite da E1-F3-H3 (`produto`, PR 46): `app/css/componentes.css` linha 90 ainda tem `.chip-area { text-transform: capitalize; }`, usada nos chips de área (`componentes-form.js`). Isso muda a exibição de nomes digitados ("aula de inglês" vira "Aula De Inglês" nos chips), contra o critério "nome que a usuária digitar aparece como ela escreveu". **E1-F3-H4, Mostrar nas fichas de área o nome como foi escrito**: Como usuária, quero ver nos chips o nome exatamente como escrevi. Critérios: [ ] remover o `text-transform: capitalize` dos chips (a inicial maiúscula de Faculdade, Trabalho e Casa já vem de `nomeParaExibir`); [ ] nome digitado igual em chips, Gerenciar e cartões; [ ] tem teste automatizado (ou verificação do estilo). Decidida pelo `produto` por ser pequena e reversível.
- Decisão do `produto` no aceite do PR 48 (pequena e reversível, sem perguntar à PO): a etiqueta de área nos cartões (tela Dia e demais) segue em CAIXA ALTA por regra do guia de design (`docs/design.md`, "Etiqueta de área: 14px, caixa alta, negrito"). O nome guardado e mostrado nos chips, em Gerenciar áreas e nos campos continua como a usuária escreveu ("aula de inglês"); no cartão aparece "AULA DE INGLÊS". Na história de exibição dos nomes, "como ela escreveu" vale para chips e telas de gerenciar; a caixa alta do cartão é só estilo e é igual para todas as áreas. Se a PO estranhar no uso, mudar para inicial maiúscula é um ajuste de design pequeno (uma história leve), não um problema desta entrega.
História H1 (nome: "Ver as tarefas de uma área"): Como usuária, quero abrir uma área e ver só as tarefas dela, para saber o que falta em faculdade, trabalho ou casa sem olhar o dia inteiro.
- Passo do `design` primeiro: a lista de áreas (aba Áreas) e a tela de uma área entram no artefato antes de construir (design.md, item 8, já prevê a lista de áreas com pendentes).
- [ ] A aba Áreas deixa de mostrar "Em construção" e lista uma linha por área (cor, ícone e nome da área, D41, nome pela função única `nomeParaExibir`), na ordem de criação, com a quantidade de tarefas pendentes ("3 pendentes" ou "Nada pendente"). O botão "Gerenciar" continua no topo.
- [ ] A linha "Sem área" aparece por último, com o losango cinza, só se houver ao menos uma tarefa sem área (mesma regra da Gerenciar).
- [ ] Tocar numa linha abre a tela daquela área, com botão "Voltar" (48px) e o nome da área no título. Voltar (botão, aba Áreas marcada ou "voltar" do aparelho) leva à aba Áreas, no mesmo ponto da rolagem e com o foco na linha de onde saiu (mesma mecânica das outras subtelas, `abas.js`).
- [ ] A tela da área mostra primeiro as tarefas PENDENTES: atrasadas primeiro (com "Atrasada" em marrom, ícone e texto, como no Dia, sem vermelho), depois da data mais próxima para a mais distante. Cada cartão mostra título, área (etiqueta, ícone e barra na cor da área) e a data por extenso (regra da E1-F0-H4).
- [ ] As tarefas FEITAS aparecem depois, num bloco "Feitas" separado, com a caixa marcada, da mais recente para a mais antiga, até 10; se houver mais, uma frase leva ao histórico: "Ver todas as tarefas feitas" (abre o histórico que já existe, E1-F1-H7). Decidido pelo `produto`: mostrar as feitas ajuda a sentir avanço por área, e o limite de 10 evita a tela comprida.
- [ ] Área sem tarefas pendentes: a mensagem "Nada pendente nesta área." (se houver feitas, elas aparecem abaixo). Área sem nenhuma tarefa: "Nenhuma tarefa nesta área ainda." mais a dica "Crie uma na aba Nova." (sem botão novo).
- [ ] Nenhuma área criada e nenhuma tarefa sem área: a aba Áreas mostra "Nenhuma área ainda." e "Crie uma para organizar suas tarefas." com o botão Gerenciar (texto já definido no design.md).
- [ ] Área removida ou com dados quebrados (sem nome) não derruba a tela: as tarefas dela aparecem em "Sem área" (D41).
- [ ] Só lê dados; marcar, editar e apagar NÃO fazem parte desta primeira versão (como foi a H4 antes da H5; ver pergunta abaixo). Os cartões não têm caixa tocável nas pendentes; a leitura de tela diz o estado.
- [ ] Funciona no celular, sem rolagem lateral; nome longo (até 60 letras) quebra em linhas; alvos de toque de 48px ou mais; teclado (Tab, Enter, Espaço) e leitor de tela funcionam.
- [ ] Continua fluida com centenas de tarefas.
- [ ] Reaproveita o cartão, as datas e a mecânica de subtelas existentes (sem componente novo, se possível).
- [ ] Tem teste automatizado (D37): cobre a contagem de pendentes por área, a linha "Sem área" (aparece/some), pendentes antes das feitas, o limite de 10 feitas, os estados vazios e a área removida.
- Fluxo enxuto: só lê dados já guardados e não muda o modelo; uma revisão (modelo médio) e o aceite do `produto`. Custo médio (duas telas, uma delas nova).
- Pergunta de negócio à PO (abaixo, "Pergunta da E1-F3-H1"): decide se esta primeira versão é só para ver ou já permite marcar e editar.
- Pergunta da E1-F3-H1 (respondida pela PO em 16/12: opção A, só ver nesta entrega): na tela de uma área, você quer só VER as tarefas ou também marcar como feita e editar ali mesmo?
  - A (recomendada): só ver nesta entrega. Entrega mais rápida e barata, fluxo enxuto; para marcar ou editar você vai à tela Dia ou Próximas, como na primeira versão das Próximas. Se sentir falta, entra logo depois como história própria ("Marcar como feita e editar na tela da área", fluxo completo, igual à E1-F1-H5).
  - B: ver, marcar e editar já nesta entrega. Mais prático no dia a dia, mas a entrega fica maior e passa pelo fluxo completo (grava dados).
  - Recomendação: A, porque a visão por área é nova e vale validá-la no uso antes de somar gravação de dados.
- Aceite do `produto` no PR 50 (decisões pequenas, sem perguntar à PO): (a) ciclo fechado: a tela da área lista TODAS as pendentes da área, atrasadas primeiro e depois futuras por data, então nada some por data; para marcar ou editar a PO vai ao Dia ou Próximas, como ela escolheu (opção A); isso é aceito, não é defeito. Se sentir falta, vira a E1-F3-H5. (b) "Ver todas as tarefas feitas" abre o histórico geral, sem filtro por área: aceito; vira a E1-F3-H6 (baixa prioridade). (c) Caso raro do "avançar" do aparelho após recarregar, teste de tela só manual e caixa alta em nomes longos: dívidas conhecidas, sem história nova (caixa alta já decidida no aceite do PR 48).
- Nota para a E4: quando as rotinas existirem (E4-F1), remover uma área também precisa perguntar o que fazer com as rotinas dela (manter em "Sem área" ou apagar, D39 e D24); entra como critério da E4-F1-H1 ou de uma história própria então.

### E1-F4 Facilitar o hábito (ideia nova aprovada)

| Código | Nome | PR | Agente / modelo | Status | Precisa de | Fluxo | Custo |
|---|---|---|---|---|---|---|---|
| E1-F4-H1 | Ver o progresso do dia ("2 de 5 feitas"; por último na E1, passo 19) | 1 PR | frontend / leve | em revisão (PR 54; aceite do `produto` recomendado, 16/12) | E1-F2-H2, E1-F1-H6 | enxuto | baixo |
| E1-F4-H2 | Mostrar um convite para instalar o app | 1 PR | design (tela) depois frontend / médio | a fazer | E1-F0-H2 | enxuto (reclassificada pelo `arquiteto`, 16/12; volta a completo se mexer em `sw.js`, `_headers` ou manifesto) | médio |

História E1-F4-H2 (nome: "Mostrar um convite para instalar o app"): Como usuária, quero que o app me convide a instalá-lo na tela inicial, para abrir a rotina com um toque.
- Decisão da PO (16/12): FAZER o aviso dentro do app; manter o ícone provisório por agora (D42). O app já está instalado no celular dela, então a instalação em si já funciona (manifesto e `sw.js` da E1-F0-H2); esta história é só o convite.
- Passo do `design` primeiro: o convite é elemento novo (faixa curta, botões, texto) e entra no artefato antes de construir.
- [ ] O convite só aparece quando o navegador oferece instalar o app E o app ainda não está instalado (não aparece com o app já aberto como app instalado).
- [ ] Texto curto, em português, sem jargão (ex.: "Instale o app para abrir a rotina com um toque.").
- [ ] Tem dois botões: "Instalar" (abre a instalação do navegador) e "Agora não".
- [ ] Se ela tocar em "Agora não", o convite não volta a aparecer; essa escolha fica guardada só no aparelho, com um sinal simples de sim/não e nenhum dado sensível, e não entra na cópia dos dados.
- [ ] Decidido pelo `produto` (pequeno e reversível): no iPhone/Safari, que não oferece o botão, aparece uma dica de uma linha ("No iPhone: toque em Compartilhar e depois em Adicionar à Tela de Início."), com o mesmo "Agora não"; sem botão "Instalar". Mostrar a dica é melhor do que sumir, porque é o único jeito de ela descobrir o caminho nesse aparelho.
- [ ] O convite some assim que o app é instalado (sem recarregar a página).
- [ ] Não atrapalha a tela do dia: não cobre tarefas nem os botões, não empurra o conteúdo de forma que ela perca o lugar, e não é um aviso que bloqueia.
- [ ] Funciona no celular, sem rolagem lateral, com alvos de toque de 48px ou mais, teclado e leitor de tela funcionam.
- [ ] Não guarda nem envia segredos; sem rede, sem biblioteca nova.
- [ ] Tem teste automatizado da lógica (quando mostrar, dispensar, lembrar a escolha, iPhone e depois de instalado), D37.
- Fluxo ENXUTO (reclassificada em 16/12): começou "completo" por cautela, mas o `arquiteto` confirmou que a solução não toca em `sw.js`, `_headers` (CSP) nem `manifest.webmanifest`, e a única gravação é um sim/não numa chave própria do aparelho, fora dos dados do app. Uma só revisão (modelo médio) e o aceite do `produto`. Condição: se o `frontend` precisar mexer em algum desses três arquivos, volta a ser completo. Aceite do design: o design já está no guia (`docs/design.md`) e os quadros "Dia com convite Android" e "Dia com dica iPhone" já estão no artefato.
- Ícone: continua o provisório (D42). Desenhar o ícone definitivo fica como ideia futura, sem história.
- **Aceite do `produto` (16/12, PR 52): recomendado**, com 219 testes passando e `sw.js`/CSP/manifesto sem mudança (continua enxuta). Pontas soltas decididas pelo `produto` (pequenas e reversíveis):
  - Dispensou sem querer e não consegue rever o convite: ACEITO como está. O app já está instalado no celular dela, então o convite não tem o que oferecer; o sim/não fica só no aparelho e se desfaz limpando os dados do site. Ideia futura (Talvez, sem história): botão "Rever o convite de instalação" nos ajustes, só se ela trocar de aparelho ou dispensar sem querer de novo.
  - Convite nunca aparece no app já instalado: é o comportamento pedido (critério 1), não é falha.
  - Faixa ocupa 14 a 17% da altura em celular pequeno e some com o teclado aberto: ACEITO por enquanto (some ao tocar em "Agora não" ou instalar, e ela é a única usuária e já instalou). Se incomodar no Samsung, abrir história pequena para encurtar o texto e a altura.
  - Parte do DOM da faixa sem teste automático (só a lógica tem): dívida conhecida, coberta pela conferência manual do `qa`; vale uma história de teste de tela quando houver teste de DOM no projeto.
  - Não testado no Samsung real nem com o prompt real do Chrome: conferência dela após o merge (ver comentário de aceite).
  - Ícone provisório: segue D42.
- **Solução técnica (`arquiteto`, 16/12)**:
  - **Reclassificação: FLUXO ENXUTO.** Nada muda em `sw.js`, `_headers` (CSP) nem `manifest.webmanifest`: o convite é só um script do próprio site (`script-src 'self'` já cobre), sem estilo inline (usa classes no `componentes.css`), sem rede e sem biblioteca. A única gravação é um sim/não numa chave própria do aparelho, que não é dado do app. Se o `frontend` precisar mexer em algum desses três arquivos, volta a ser completo.
  - **Detectar "dá para instalar"**: no `main.js`, ouvir `beforeinstallprompt` (Chrome/Samsung), chamar `preventDefault()` e guardar o evento; o botão "Instalar" chama `evento.prompt()` uma vez. Alternativa descartada: depender só do menu do navegador (a PO pediu o botão).
  - **Detectar "já instalado"**: `matchMedia('(display-mode: standalone)').matches` ou `navigator.standalone === true` (iPhone) na abertura = não mostra. Ouvir `appinstalled` (e o resultado `accepted` do `prompt()`) para esconder a faixa na hora, sem recarregar. Alternativa descartada: `getInstalledRelatedApps` (pouco suportado, sem ganho).
  - **iPhone/Safari**: detecção simples `/iphone|ipad|ipod/i` no `userAgent` (mais iPad que se apresenta como Mac: `maxTouchPoints > 1`), só quando NÃO está em standalone. Mostra a dica de uma linha, sem botão "Instalar". Em outros navegadores sem o evento, não mostra nada (sem convite que não funciona).
  - **"Agora não"**: `localStorage`, chave `minhaRotina:convite-instalar-dispensado` com o texto `'1'`. Fica fora da chave `minhaRotina:dados`, então não entra na exportação nem na restauração (a cópia lê só pelo repositório). Se o `localStorage` falhar, o convite simplesmente não é lembrado (não quebra). Para mudar depois: apagar a chave volta a mostrar o convite.
  - **Onde aparece**: uma faixa FIXA logo acima da barra de abas (irmã do aviso curto, antes dele no DOM), visível em todas as abas, com `role="region"` e rótulo. Para não cobrir nada, enquanto a faixa existe o `body` ganha uma classe que soma a altura dela ao espaço de baixo (`padding-bottom`), de modo que o fim das tarefas não fica escondido; o topo e o ponto de rolagem não mudam. Não usa `role="alert"` nem foca nada sozinho (não bloqueia). O `design` confirma altura e cores no artefato.
  - **Arquivos novos**:
    - `app/js/instalar-convite.js`: lógica pura, sem DOM, testável no Node. Funções: `decidirConvite({ jaInstalado, ehIphone, temEventoDeInstalar, dispensado })` devolve `'instalar'`, `'dica-iphone'` ou `'nenhum'`; `ehIphoneSafari(userAgent, maxTouchPoints)`; `lerDispensado(armazenamento)` e `gravarDispensado(armazenamento)` (recebem o storage como parâmetro, para o teste usar um falso).
    - `app/js/telas/convite-instalar.js`: tela/DOM. `criarConvite({ antesDe })` monta a faixa (botões de 48px, texto via `textContent`), liga os eventos `beforeinstallprompt`/`appinstalled`, e usa a função acima para decidir.
  - **Arquivos alterados**: `app/js/main.js` (uma linha para iniciar o convite; ele precisa ouvir `beforeinstallprompt` cedo, antes de `load`), `app/css/componentes.css` (estilo da faixa e a classe do `body`), `docs/design.md` (nota do componente). `abas.js` não precisa mudar: a faixa é montada pelo `main.js` antes do `<nav id="abas">`.
  - **Testes** (`testes/instalar-convite.test.js`, estilo dos testes atuais): quando mostrar (`instalar`, `dica-iphone`, `nenhum`), já instalado (standalone e `navigator.standalone`), dispensado lembrado e não lembrado, iPhone e iPad-como-Mac, e `localStorage` quebrado sem erro. O trecho do DOM é fino e fica para a conferência manual do `qa` (Chrome no Samsung: aparece e some ao instalar; app já instalado: não aparece).
  - **Versão leve/e-ink**: não afetada; o convite só existe na versão de celular e não aparece em standalone.

Por que "completo" quando não é óbvio:
- E1-F0-H2: base do app, com `sw.js` (cache) e `.gitignore`/segredos; tudo roda em cima dela.
- E1-F2-H2: pequena, mas grava dados guardados.
- Histórias de rotina (E4-F1, D40): todas completas; gravam rotina e marcas por dia e entram na cópia dos dados.
- E1-F2-H6: restaurar substitui os dados guardados e lê um arquivo externo não confiável.
- E1-F1-H5: marcar, editar e apagar nas Próximas grava dados guardados.
- E1-F3-H2: criar, renomear e remover área mexe em dados guardados (remover área com tarefas).
- E1-F4-H2: saiu desta lista: era completa na dúvida, mas o `arquiteto` confirmou que não muda `sw.js`, CSP nem manifesto; agora é enxuta (volta a completa se algum desses arquivos precisar mudar).
- Enxutas só leem dados já guardados ou são só estrutura/documento (E1-F0-H3, E1-F1-H3, E1-F1-H1, E1-F1-H4, E1-F3-H1, E1-F4-H1).
- E1-F4-H2: enxuta (reclassificada pelo `arquiteto`): o convite é um script do próprio site e só grava um sim/não no aparelho, fora dos dados do app.
- E1-F1-H6: completa mesmo sendo de leitura, porque pode criar um campo novo nos dados (`feitaEm`).
- E1-F0-H4: enxuta: só mexe na exibição das datas; o dado guardado e os formulários não mudam.
- E1-F1-H8: enxuta: só tira a data de dois tipos de cartão; não toca em dados.
- E1-F0-H5: completa: os testes cobrem dados, cópia e arquivo externo não confiável, e mudam as regras do projeto (`CLAUDE.md`, `dev.md`, `qa.md`).
- E1-F1-H7: completa porque depende do `feitaEm` e do tratamento das tarefas antigas sem esse campo.

História E1-F4-H1 (nome: "Ver o progresso do dia"): Como usuária, quero ver quanto já fiz hoje ("2 de 5 feitas"), para sentir avanço sem cobrança.
- **O que conta** (D31, decidido pelo `produto`): X = tarefas com data de HOJE que foram feitas hoje (`feitaEm` de hoje); Y = X + tarefas com data de hoje ainda pendentes. Ficam fora de X e de Y: atrasadas (pendentes ou feitas hoje), tarefas de amanhã ou de outro dia (mesmo marcadas hoje), tarefas antigas sem `feitaEm` e tarefas de hoje que foram feitas antes de hoje.
- [ ] O cabeçalho do Dia (abaixo da data) mostra "X de Y feitas hoje", em texto simples, no estilo de contagem do guia (#52606D, 16px). No singular: "1 de 1 feita hoje". Sem barra, sem porcentagem, sem pontos, sem sequência e sem mensagem de cobrança ("0 de 3 feitas hoje" é só informação).
- [ ] Marcar uma tarefa de hoje como feita: X sobe 1 e Y não muda. Desmarcar (ou tocar em "Desfazer" no aviso): X desce 1, Y não muda. O contador atualiza na hora, junto com o redesenho da lista, sem piscar nem perder a rolagem.
- [ ] Marcar uma tarefa atrasada, de amanhã ou de outro dia NÃO muda o contador (ela aparece em "Feitas hoje" normalmente, D31).
- [ ] Apagar uma tarefa de hoje, ou mudar a data dela na edição, recalcula o contador (a que sai de hoje deixa de contar em X e Y; a que entra em hoje conta como pendente em Y).
- [ ] Sem tarefas de hoje (Y = 0), o contador NÃO aparece (nem "0 de 0"). Isso inclui o caso de só ter marcado tarefa de outro dia.
- [ ] Concordância com a mensagem de Hoje (E1-F1-H9), sem contradição: "Tudo feito por hoje." aparece SÓ quando Y > 0 e X = Y (ou seja, o contador mostraria "N de N"). Com Y = 0 o bloco Hoje mostra "Nada para hoje." mesmo que haja algo em "Feitas hoje" de outro dia. Com pendente em Hoje, não há mensagem. A regra da H9 passa a usar a mesma contagem do contador (uma só função, para os dois nunca divergirem).
- [ ] Atrasadas pendentes não impedem "Tudo feito por hoje." nem o "N de N": a mensagem é sobre as tarefas DE HOJE e o bloco Atrasadas continua visível acima (aceito, como na H9).
- [ ] Nesta etapa o contador conta só TAREFAS. Quando a E4 trouxer as rotinas, passa a contá-las (E4-F1-H4, anotado lá).
- [ ] Leitor de tela: o contador é texto normal, lido na ordem da tela, depois da data ("2 de 5 feitas hoje"). Não é região de aviso ao vivo, porque o aviso "Feita."/"Desmarcada." já é anunciado e a repetição atrapalharia.
- [ ] Funciona no celular, sem rolagem lateral, sem quebrar o cabeçalho (engrenagem continua com 48px); contraste conforme o guia.
- [ ] Só lê dados já guardados; não cria campo novo nem muda a cópia dos dados.
- [ ] Tem teste automatizado (D37): função pura de contagem cobrindo hoje feita hoje, hoje pendente, atrasada (pendente e feita hoje), amanhã e outro dia feitos hoje, sem `feitaEm`, hoje feita antes de hoje, Y = 0 (sem contador), marcar e desmarcar, e a mensagem "Tudo feito por hoje." só com Y > 0 e X = Y (atualiza também o teste de `mensagemHojeVazio`).
- Design: o `design` NÃO precisa desenhar de novo: o Dia no artefato e o `docs/design.md` já têm o "X de Y feitas" no cabeçalho. Pedir só uma conferência rápida do `frontend` no guia (posição, singular e o estado sem contador); se o artefato não mostrar o estado "sem tarefas hoje" sem contador, é só a ausência da linha, sem quadro novo.
- Fluxo ENXUTO (só lê dados, não grava nada; muda um texto da H9). Uma revisão (modelo médio) e o aceite do `produto`. Cabe em 1 PR; `frontend` / leve. Pontas soltas (a) e (b) do aceite da H9 ficam resolvidas: (a) por esta regra (outro dia marcado não gera "Tudo feito por hoje."); (b) aceita como está.
- Pergunta de negócio à PO: nenhuma; as regras acima são pequenas e reversíveis, decididas pelo `produto`.

História H2: Como usuária, quero abrir o app pelo ícone na tela inicial, para chegar à tela do dia em um toque.
- [x] O app tem nome, ícone e abre em tela cheia ao ser instalado pelo celular. (Entregue na E1-F0-H2: `manifest.webmanifest` com `display: standalone`, nome "Minha Rotina", ícones provisórios 192/512/SVG, `apple-touch-icon` e `sw.js` mínimo. A PO já instalou no Samsung/Chrome em 16/12.)
- [ ] ~~Há uma dica curta de "como instalar" na primeira vez.~~ PROPOSTA DE CORTE (aguarda ok da PO): o passo a passo já está em `docs/publicacao.md`, ela já instalou, e é uma usuária só. Sem dica no app, a história não tem mais nada a construir.
- [x] Abre direto na tela do dia. (`start_url` é `index.html`, que abre na aba Dia; conferir de relance no celular.)

Fora do escopo desta história (nada a construir agora): uso sem internet na abertura é a E5 (o `sw.js` não guarda nada, de propósito); botão "Instalar" dentro do app e ícone definitivo são decisões da PO abaixo.

Decisões para a PO (E1-F4-H2), recomendação em negrito:
- Dica de instalação no app: (A) **não fazer, o guia basta e ela já instalou**; (B) um aviso de uma linha na primeira abertura, com botão "Instalar" quando o celular oferecer (1 PR pequeno, enxuto).
- Ícone: (A) **manter o provisório até a E1 acabar e escolher o definitivo junto com o `design` (entra na lista "Talvez/ajustes visuais")**; (B) desenhar o definitivo agora (1 PR pequeno de troca de imagens).
Se ela escolher B em qualquer um, vira história nova (ex.: E1-F4-H3 "Mostrar um convite para instalar" ou "Trocar o ícone do app"), com critérios e teste quando houver código.

### Fechamento da E1 (`produto`, 16/12, PR 54 é a última história)

- Aceite do `produto` no PR 54 (decisões pequenas): (a) ciclo fechado: o contador acompanha marcar, desmarcar, editar e apagar; nada a fechar. (b) Dívida conhecida: o contador conta só tarefas; as rotinas entram na E4-F1-H4. (c) Dívida: teste de tela só manual (sem teste de DOM no projeto), já anotada nos PRs 50 e 52. Nenhuma história nova.
- Critérios de saída (seção "Pronto da etapa 1"): [x] histórias construídas (com o PR 54 mergeado); [ ] app publicado e instalado: instalado sim, falta ela conferir o convite no Samsung; [ ] 5 dias seguidos de uso real: AINDA NÃO; [ ] sem erro que impeça o uso: depende do uso real; [ ] sem segredo e com o aviso "dados só neste aparelho": conferir de relance (o `seguranca` já revisou cada PR).
- Sobrou na E1, sem urgência: E1-F3-H5 (marcar e editar na tela da área) e E1-F3-H6 (filtrar o histórico por área), só se ela sentir falta no uso; E1-F0-H5 e outras linhas ainda com status "em revisão" ou "a fazer" nesta tabela embora já mergeadas (faxina de status: conferir contra os PRs mergeados e marcar "feita"); ícone definitivo e botão "Rever o convite" ficam como ideias (Talvez).
- O que a usuária precisa fazer para encerrar a E1: (1) mergear o PR 54; (2) usar o app por 5 dias seguidos com tarefas reais, fechando e reabrindo, e exportando uma cópia ao fim; (3) no Samsung, conferir: convite de instalar (some no app instalado), contador "X de Y feitas hoje" ao marcar e desmarcar, faixa do convite sem atrapalhar com o teclado; (4) dizer ao `produto` se algo atrapalhou; o que sobrar vira história.
- Próximo (recomendação, decisão de negócio da PO): ver as opções abaixo.
  - A (recomendada): começar a E2 pelo portão E2-F0-H1 (`arquiteto` e `seguranca` validam a terapia no aparelho, sem código) enquanto ela faz os 5 dias de uso real. Aproveita as férias (D18) e o portão é só definição, sem risco para os dados. O código da E2 só começa depois do portão e do aceite dela.
  - B: esperar os 5 dias de uso real e a faxina de pontas antes de abrir a E2. Mais calmo, mas gasta dias de férias sem avanço.

### Depois do E1 (checagens do fluxo)
- Cada PR passa por arquiteto, seguranca e qa antes do aceite do produto.
- Publicação (Cloudflare Pages) fica com o `dev`; sem custo.

## E2 Registrar a terapia no aparelho (esboço, sem critérios de aceite)

Dados de terapia são sensíveis: toda história daqui deve lembrar disso. Antes de começar, `arquiteto` e `seguranca` validam a base (PIN, criptografia, chave própria, ver D10 item 5): é o portão E2-F0-H1 abaixo. Decisões da PO sobre a E2 já tomadas: D13 a D16, e D18 (começa nas férias, depois do passo 19 do E1). Critérios de aceite ainda a detalhar. Não entra no E1. O formato do registro com a terapeuta segue pendente e não bloqueia a base de PIN e criptografia.

Todas as histórias da E2 são **fluxo completo** (dados sensíveis de terapia); custo em tokens segue o padrão do modelo (leve = baixo, médio = médio, forte = alto).

Reordenada em 17/12 depois da D46, seguindo a seção 8 de `docs/terapia-seguranca.md`. A ordem dos códigos é a ordem de construção. Todas: **fluxo completo**, sempre com os critérios de segurança da D47 (exigências 1 a 12 e vetos do `seguranca`; cada história cita os que lhe cabem) e teste automatizado do `qa` (D37). Nenhum registro de terapia vai ao ar sem o cofre (F1), o PIN (F2), o aviso e a cópia (F3).

Mapa dos códigos antigos para os novos: E2-F5-H1 = E2-F1-H1; E2-F1-H1 e H4 = E2-F2-H1 (juntas); E2-F1-H2 = E2-F2-H2; E2-F1-H3 = E2-F2-H4; E2-F5-H2 = E2-F3-H1; E2-F2 = E2-F4; E2-F3 = E2-F5; E2-F4 = E2-F6. Novas: E2-F2-H3, E2-F3-H2, E2-F7-H1. `docs/terapia-seguranca.md` ainda usa os códigos antigos (é o texto do portão).

| Código | Nome | PR | Agente / modelo | Status | Precisa de | Fluxo |
|---|---|---|---|---|---|---|
| E2-F0 | Abrir o caminho da terapia | | | | | |
| E2-F0-H1 | Validar a terapia no aparelho com arquiteto e seguranca (portão, sem código) | sem código | arquiteto e seguranca / forte | CONCLUÍDO (17/12): aprovado pelo `seguranca` com exigências; PO respondeu as 4 perguntas (D43 a D46) | | |
| E2-F1 | Montar o cofre da terapia (sem tela) | | | | | |
| E2-F1-H1 | Criar o cofre que guarda a terapia criptografada no aparelho (cripto, envelope e testes; sem tela de registro) | 1 PR | arquiteto (detalha) e dev / forte; `seguranca` e `qa` revisam | feita (PR 57) | E2-F0-H1 | completo |
| E2-F2 | Proteger a terapia com PIN | | | | | |
| E2-F2-H1 | Criar o PIN da terapia e anotar o código de recuperação (D16, D46: mostra o código uma vez, só segue depois de digitá-lo de volta) | 1 PR (se ficar grande, 2 partes: PIN, depois código) | design / médio (telas), frontend e dev / forte | feita (PR 59, mergeado) | E2-F1-H1 | completo |
| E2-F2-H2 | Entrar na aba Terapia com o PIN (espera após erros, trancar sozinho: 1 min fora ou 10 min parada, D43; salvar antes de trancar) | 2 PRs recomendados (parte 1 de 2: entrar e trancar; parte 2 de 2: freio e bloqueio por tempo); cabe em 1 se o `dev` achar | dev e frontend / forte | feita (PR 61, parte 1, e PR 62, parte 2; 17/12; aguardando merge do PR 62) | E2-F2-H1 | completo |
| E2-F2-H3 | Esqueci o PIN: entrar com o código de recuperação e criar PIN novo | 1 PR (cabe em ~3h; se passar disso, dividir: parte 1 de 2 = lógica sem tela e testes com o cofre real; parte 2 de 2 = telas, Voltar e textos) | dev e frontend / forte; design / médio (telas); qa / médio (testes) | feita (PR 66, 18/12; aguardando merge) | E2-F2-H2 | completo (dados sensíveis, PIN, segredos) |
| E2-F2-H4 | Trocar o PIN (inclui unificar `ehSegredoErrado`, hoje repetida em `fluxo-esqueci.js` e `fluxo-entrar.js`, em uma função só; ver dívidas do aceite da E2-F2-H3) | 1 PR | dev / forte | feita (PR 74, 20/12; aguardando merge; aceite recomendado; D74 a D76; falta só o roteiro D61 no celular dela) | E2-F2-H2, E2-F2-H6 | completo |
| E2-F2-H6 | Guardar a terapia só se o cofre ainda é o mesmo (condição de entrada da E2-F4-H1, do `seguranca` no PR 71: sem tela nova; ver "Condição técnica E2-F2-H6" abaixo) | 1 PR | dev / forte; qa / médio (testes) | em revisão (PR 72: aceite recomendado, falta o merge dela; revisões do arquiteto, seguranca e qa feitas; código no branch `claude/f2h6-cofre-mesmo-1797860000`; escopo ajustado em 19/12: sem PBKDF2 e sem evento `storage`, D72 e D73; vem ANTES da E2-F4-H1) | E2-F3-H2 | completo (dados, cofre, segredos) |
| E2-F2-H7 | Trancar a outra aba na hora quando o cofre mudar (evento `storage`; D72) | 1 PR | dev / médio | feita (PR 75, 21/12; aguardando merge; aceite recomendado; 642 testes; recado provisório, texto final a conferir pelo `design`) | E2-F2-H6 | completo |
| E2-F2-H8 | Medir no celular dela o tempo de PIN, criar e restaurar e decidir o número de voltas do PBKDF2 (D73) | 1 PR | arquiteto / forte; dev / médio | feita (PR 77, 25/12; aguardando merge; aceite recomendado): medição real no celular dela, padrão 1.200.000 voltas (D79), piso por papel, página de medição removida; 648 testes | E2-F2-H6 | completo (segredos) |
| E2-F2-H9 | Validar o formato do PIN e a espera do freio em um lugar só (dívidas `validarFormatoPin` e `barradoPeloFreio` do `arquiteto`, PR 74) | 1 PR (pode ser pago junto da E2-F2-H7) | dev / leve | a fazer (baixa prioridade; criada em 20/12) | E2-F2-H4 | completo (mexe em PIN) |
| E2-F2-H5 | Abrir o app mesmo se o navegador bloquear o armazenamento (o convite de instalar lê o armazenamento sem proteção; dívida antiga achada pelo `qa` no PR 66) | 1 PR | dev / leve | a fazer | nenhuma | enxuto (não mexe em terapia, PIN nem segredos; só trocar a leitura por uma protegida e testar) |
| E2-F3 | Avisar e fazer cópia antes de usar de verdade | | | | | |
| E2-F3-H1 | Avisar que limpar o navegador apaga a terapia | 1 PR | dev / leve | feita (PR 68, 19/12; aguardando merge) | E2-F2-H2 | completo |
| E2-F3-H2 | Exportar e restaurar a cópia da terapia com o código (arquivo separado de D33/D34; fecha o ciclo) | 2 PRs (parte 1 de 2: exportar; parte 2 de 2: restaurar e tirar o aviso "não guarde nada de verdade") | dev e frontend / forte; design / médio (telas); qa / médio (testes) | feita (PR 70 e PR 71, 19/12; aguardando merge da parte 2; aceite recomendado, D67) | E2-F2-H1 | completo |
| E2-F3-H4 | Lembrar da cópia: "última cópia há X dias" e pedir armazenamento persistente (`navigator.storage.persist()`); ideia da seção 5 de `docs/terapia-seguranca.md`; não bloqueia o fim do aviso (D57) | 1 PR | dev e frontend / médio | a fazer (criado em 19/12, sai da E2-F3-H2) | E2-F3-H2 | completo (grava uma data no aparelho) |
| E2-F3-H3 | Apagar a terapia deste aparelho e recomeçar (saída para cofre quebrado ou PIN e código perdidos; confirma duas vezes, apaga também a cópia `terapia-quebrada`; sugere antes restaurar uma cópia) | 1 PR | dev e frontend / forte (função de apagar e testes), médio (telas) | feita (PR 64, 18/12; aguardando merge) | E2-F2-H2 | completo |
| E2-F4 | Registrar como foi o dia (D13: só o humor é obrigatório; o resto é opcional) | | | | | |
| E2-F4-H1 | Registrar o humor do dia (1 a 5) | 1 PR | arquiteto / forte (formato dos dados, antes); design / médio (tela, antes); frontend e dev / médio; qa / médio | em revisão (PR 80; respostas dadas, D80; aceite do `produto` recomendado em 30/12; merge espera a parte A do roteiro) | E2-F3-H2, E2-F2-H6, E2-F2-H7, E2-F2-H8 | completo |
| E2-F4-H2 | Responder às perguntas fixas do dia (opcional) | 1 PR | frontend / médio | a fazer | E2-F4-H1 | completo |
| E2-F4-H3 | Escrever um texto livre no dia (opcional) | 1 PR | frontend / leve | a fazer | E2-F4-H1 | completo |
| E2-F4-H4 | Ver o registro de dias anteriores | 1 PR | frontend / médio | a fazer | E2-F4-H1 | completo |
| E2-F5 | Preparar a sessão | | | | | |
| E2-F5-H1 | Anotar a pauta da próxima sessão como lista de itens e riscar com um toque (D14) | 1 PR | frontend / médio | a fazer (**próxima, logo após a E2-F4-H1**; ordem aprovada pelo `produto`, 30/12; dado de terapia, sensível) | E2-F3-H2 | completo |
| E2-F5-H2 | Marcar a data da próxima sessão (fica fora do cofre, em texto aberto, só a data: D44) | 1 PR | frontend / leve | a fazer | E2-F5-H1 | completo |
| E2-F5-H3 | Ver "Hoje tem sessão" na tela do Dia, mesmo com a terapia trancada (D44: só isso, sem pauta nem humor; "o que levar" completo só com a terapia aberta) | 1 PR | frontend / médio | a fazer | E2-F5-H2 | completo |
| E2-F6 | Rever a semana | | | | | |
| E2-F6-H1 | Ver o resumo automático da semana: humor e pauta aberta (D15) | 1 PR | frontend / médio | a fazer | E2-F4-H1, E2-F5-H1 | completo |
| E2-F7 | Trocar o código de recuperação | | | | | |
| E2-F7-H1 | Gerar um novo código de recuperação (exigência 2 do `seguranca`: gira a chave dos dados e recifra tudo; cópias antigas continuam abrindo com o código velho, e a tela diz isso) | 1 PR | dev / forte | a fazer (pode ficar para o fim) | E2-F2-H4, E2-F3-H2 | completo |

Ciclo fechado (conferência do `produto`): criar PIN e código, entrar, esquecer o PIN e voltar pelo código, trocar o PIN, exportar e restaurar a cópia estão todos cobertos antes do primeiro registro. Ponta solta aceita: trocar o código só vem no fim (F7).

### Estimativa por história da E2 (17/12; regra da D17 revisada)

| História | Horas |
|---|---|
| E2-F1-H1 cofre | 3h |
| E2-F2-H1 criar PIN e código | 3h |
| E2-F2-H2 entrar com PIN e trancar | 3h |
| E2-F2-H3 esqueci o PIN | 3h (revisada em 18/12: dois passos de PIN novo, freio compartilhado e testes com o cofre real) |
| E2-F2-H4 trocar o PIN | 2h |
| E2-F2-H6 guardar só se o cofre é o mesmo (criada em 19/12; revisada: 3h, sem PBKDF2 nem `storage`) | 3h |
| E2-F2-H7 trancar a outra aba pelo evento `storage` (criada em 19/12) | 1h |
| E2-F2-H8 medir e decidir as voltas do PBKDF2 (criada em 19/12) | 1h |
| E2-F2-H5 abrir o app com armazenamento bloqueado (criada em 19/12) | 1h |
| E2-F3-H4 lembrar da cópia (criada em 19/12) | 1h30 |
| E2-F3-H3 apagar e recomeçar | 1h30 |
| E2-F3-H1 aviso de limpar o navegador | 1h30 |
| E2-F3-H2 cópia da terapia | 3h |
| E2-F4-H1 humor (revisada em 26/12: era 2h; sobe para 3h por causa das condições de pendente, conflito e cópia) | 3h |
| E2-F4-H2 perguntas fixas | 2h |
| E2-F4-H3 texto livre | 1h30 |
| E2-F4-H4 ver dias anteriores | 2h |
| E2-F5-H1 pauta | 2h |
| E2-F5-H2 data da sessão | 1h30 |
| E2-F5-H3 "Hoje tem sessão" | 2h |
| E2-F6-H1 resumo da semana | 2h |
| E2-F7-H1 novo código | 2h30 |
| **Total (20 histórias; eram 17, mais E2-F2-H5, E2-F2-H6 e E2-F3-H4, D67)** | **cerca de 41h (faixa 37 a 45h)** |

Andamento da E2 (19/12, D67): **7 de 20 histórias feitas** (E2-F1-H1, E2-F2-H1, H2, H3, E2-F3-H1, H2, H3; algumas aguardando merge), cerca de 18h entregues. **Restam 13 histórias, cerca de 23h.** Ordem seguinte: (1) E2-F2-H6 guardar só se o cofre é o mesmo (3h), (2) E2-F2-H4 trocar o PIN (2h), (3) E2-F4-H1 humor, primeiro registro real, e o resto da E2-F4, F5 e F6; E2-F2-H5, E2-F3-H4 e E2-F7-H1 entram quando houver folga (nenhuma bloqueia os registros).

Andamento da E2 (20/12, aceite do PR 74): **8 de 20 histórias feitas** (as 7 acima mais E2-F2-H4 trocar o PIN, aguardando merge), cerca de 20h entregues. **Restam 12 histórias, cerca de 21h.** Ordem recomendada a seguir (o `produto` decide, é pequena e fácil de desfazer): (1) **E2-F2-H7** trancar a outra aba (1h; pré-requisito explícito de qualquer tela de registro), (2) **E2-F2-H8** medir o PBKDF2 no celular dela (1h; "fazer antes de guardar terapia de verdade"), (3) **E2-F4-H1** humor, o primeiro registro real. H7 e H8 são condições de entrada da E2-F4-H1 (confirmado nas linhas da H7, da H8 e da condição de entrada da E2-F4-H1); a exigência 1 e 2 da H6 já está paga. H7 vai primeiro por ser só do `dev` e não depender dela; H8 depois, porque precisa do celular dela e só vira decisão de negócio se o PIN passar de poucos segundos. E2-F2-H5, E2-F3-H4 e E2-F7-H1 seguem para quando houver folga.

Andamento da E2 (25/12, E2-F2-H8 feita, aguardando merge): **10 de 20 histórias feitas** (as anteriores mais E2-F2-H8: medição no celular dela e padrão de 1.200.000 voltas, D79). Cerca de 22h entregues. **Restam 10 histórias, cerca de 20h** (E2-F2-H5, E2-F3-H4, E2-F4-H1 a H4, E2-F5-H1 a H3, E2-F6-H1, E2-F7-H1; contagem aproximada, a lista de 20 já tinha pequenas imprecisões). Próxima: **E2-F4-H1** (humor, o primeiro registro real). E2-F2-H9 segue aberta (baixa prioridade).

**Condições de entrada da E2-F4-H1 (25/12, aceite do PR 77):**
- [x] E2-F2-H6 (guardar só se o cofre é o mesmo), E2-F2-H7 (trancar a outra aba) e E2-F2-H8 (voltas do PBKDF2) cumpridas.
- [ ] **A usuária faz o roteiro D61 no celular**: trocar o PIN, baixar a cópia, restaurar a cópia e ver o aviso do navegador. Ao trocar o PIN, o cofre de teste já passa a usar 1.200.000 voltas (D79).
- [ ] **O `design` define a mensagem do achado (b)** (texto pendente + terapia trancada por fora: "não foi guardado") e o texto final do recado `trancada-outra-aba`.
- [ ] **O `design` define as telas da E2-F4-H1** (ela tem tela) e a sessão principal as coloca no artefato Design (D23) antes de o `frontend` construir.
- [ ] Demais condições já registradas abaixo (conflito-gravacao por 'dados', `estaAberto()` depois de trocar PIN ou código, `obterPendente` síncrono, testes dos caminhos de pendente).
- Decisões de negócio da E2-F4-H1 (quais campos o humor tem, escala, o que aparece na tela) chegam à usuária com 2 ou 3 opções e recomendação quando a etapa começar; nada é decidido por ela agora.

Histórico (21/12, aceite do PR 75): **9 de 20 histórias feitas** (as 8 acima mais E2-F2-H7 trancar a outra aba, aguardando merge), cerca de 21h entregues. **Restam 11 histórias, cerca de 20h.** Próxima: **E2-F2-H8** (medir o PBKDF2 no celular dela; precisa do aparelho dela), depois **E2-F4-H1** (humor). E2-F2-H9 segue aberta (não foi paga na H7).

#### Pontas soltas do aceite da E2-F2-H7 (`produto`, 21/12, PR 75)

- [ ] **Infra/qa "Testar as telas em um navegador de verdade (Playwright)"** (recomendação do `qa`: hoje os testes só leem o código das telas; o `qa` achou um erro de sintaxe que impedia a tela de carregar). 1 PR, qa e dev / médio, prioridade baixa, **fluxo completo** (toca em telas de terapia), sem custo (Playwright é gratuito). Recomendado antes de a E2-F4 ter muitas telas; decisão de entrar no escopo é da usuária (ver comentário do PR).
- [ ] **Texto do recado `trancada-outra-aba`**: o `design` confere o texto provisório ("Por segurança, a terapia foi trancada porque foi mudada em outra aba. Entre de novo com o PIN (se você trocou o PIN lá, use o PIN novo).") antes do merge ou na E2-F4-H1.
- Ciclo fechado respondido: se ela trancar, trocar o PIN, apagar ou restaurar em uma aba, a outra tranca sozinha e ela entra de novo com o PIN. Não sobra aba aberta com chave velha. Texto pendente trancado por fora é tratado na E2-F4-H1 (condições do `arquiteto`).
- E2-F2-H9 continua aberta (não coube na H7).

#### Pontas soltas do aceite da E2-F2-H4 (`produto`, 20/12, PR 74)

- [ ] **E2-F2-H9 "Validar o formato do PIN em um lugar só"** (dívida baixa do `arquiteto`: `validarFormatoPin`; hoje a conferência de "6 números" está repetida nas telas de entrar, esqueci o PIN e trocar o PIN; juntar em uma função, usando `cofre.tipoDoPin()`, com teste). 1 PR, dev / leve, enxuto não: **fluxo completo** (mexe em PIN). Prioridade baixa; entra junto da primeira mexida em `fluxo-entrar.js` (a E2-F2-H7 mexe nele: pagar lá, sem história separada se couber em 30 min).
- [ ] **Dívida `barradoPeloFreio`** (dívida baixa do `arquiteto`): a checagem "o freio está ativo?" está escrita de formas ligeiramente diferentes nos fluxos; unificar em `erro-cofre.js` ou módulo vizinho, com teste de que todos os fluxos recusam durante a espera. Vai junto da E2-F2-H9 (mesmo PR, mesma natureza).
- [ ] **Roteiro D61 do celular, parte da E2-F2-H4** (só dela, em aparelho real, com terapia de teste; fica pendente e **não bloqueia o merge**, mas precisa estar feito antes do primeiro registro real da E2-F4-H1): (1) abrir a terapia e tocar "Trocar o PIN"; (2) errar o PIN atual e ver a mensagem fixa; (3) PIN óbvio (123456) recusado e "os dois PINs são diferentes"; (4) trocar com sucesso e ver a faixa "PIN trocado. Sua terapia continua aberta."; (5) trancar e entrar com o PIN novo; conferir que o antigo não abre; (6) esquecer o PIN de propósito e entrar com o código de recuperação (continua o mesmo); (7) tocar Voltar do Android em cada passo e ver que nada é trocado; (8) esconder o app no meio da troca e voltar; (9) restaurar a cópia baixada antes da troca com o código e ver que cria PIN novo. Anotar no PR o que estranhou.
- Ciclo fechado respondido: ela troca o PIN, entra com o novo, e se esquecer o novo o código de recuperação continua abrindo e deixa criar PIN novo. Trocar o código é a E2-F7-H1 (já no backlog, pode ficar para o fim). Senha longa continua fora (D45).

### Portão E2-F0-H1: proposta do arquiteto

Proposta completa (cofre cifrado, PIN, código de recuperação, cópia, limites, perguntas à PO e nova ordem das histórias) em `docs/terapia-seguranca.md`. Status (17/12): CONCLUÍDO. Aprovado pelo `seguranca` com exigências; PO respondeu as 4 perguntas (D43, D44, D45, D46). As exigências 1 a 12 e os vetos do `seguranca` valem como critérios das histórias da E2 (D47). A E2 já foi reordenada na tabela acima.

### Critérios de aceite da primeira história: E2-F1-H1 "Criar o cofre que guarda a terapia criptografada no aparelho"

Como usuária, quero que o que eu escrever na terapia fique guardado criptografado no meu aparelho, para que ninguém que mexa no app ou nos arquivos do navegador leia. (Dados de terapia são sensíveis: nada de texto aberto em lugar nenhum.) Fluxo completo, forte. Sem tela de registro; aparece para ela só nas histórias seguintes. Detalhes técnicos ficam com o `arquiteto` (`docs/terapia-seguranca.md`).

- [ ] Existe o cofre: guarda e lê dados da terapia só cifrados (AES-256-GCM), com a chave dos dados embrulhada por duas fechaduras (PIN e código de recuperação), sem guardar PIN, hash do PIN nem código em lugar nenhum (veto 4).
- [ ] Derivação da chave com PBKDF2-SHA-256 e 600 mil iterações; sal de 16 bytes e IV de 12 aleatórios, novos a cada gravação e a cada reembrulho (exigência 3, veto 4); iterações abaixo de 300 mil são recusadas.
- [ ] AAD = versão + papel ("dados", "pin" ou "recuperacao") em todo uso do AES-GCM, inclusive no embrulho (exigência 3).
- [ ] A chave dos dados só é extraível no instante de embrulhar; no uso normal entra por `unwrapKey` com `extractable:false` (exigência 1).
- [ ] A fechadura do PIN tem o campo `tipo` (`pin6` ou `senha`), para trocar por senha longa sem recifrar (D45, exigência 12).
- [ ] Trocar a fechadura (PIN ou código) exige a atual, reembrulha com sal e IV novos e não perde dados (exigência 1).
- [ ] Gravação atômica: o envelope novo só substitui o antigo depois de confirmar que abre; se a gravação falhar, o antigo fica (exigência 5).
- [ ] Envelope e arquivo são validados antes de usar: iterações entre 300.000 e 2.000.000, campos conhecidos, base64 válido, tamanhos fixos de sal e IV, limite de 2 MB, tudo ou nada (exigência 4).
- [ ] Gerador do código: alfabeto de 32 caracteres sem 0, O, 1 e I, `getRandomValues` com `byte & 31`, 24 caracteres (120 bits); a função existe e é testada, sem tela ainda (exigência 10).
- [ ] Sem vazamento: nenhum `console.*` com objeto de erro em `app/js/terapia/` (só mensagens fixas); nada de terapia, PIN ou código em URL, hash, title, localStorage ou sessionStorage abertos; a chave `dados-corrompidos` nunca recebe terapia; envelope quebrado não é apagado, e sim copiado para chave própria da terapia (exigência 8, veto 3).
- [ ] Nenhum texto de interface promete "inviolável", "ninguém acessa" ou "criptografia forte" (veto 4); a linguagem é "protegida por PIN e criptografia no aparelho".
- [ ] Tem teste automatizado do `qa`: vetores conhecidos; IV diferente a cada gravação; PIN errado falha; trocar o PIN não perde dados; envelope adulterado ou com iterações fora da faixa é recusado; varredura de localStorage e sessionStorage sem PIN, código nem texto da terapia; nenhuma saída de console nos fluxos; varredura que falha se houver `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval` ou `new Function` com texto digitado ou de arquivo no app inteiro (exigências 11 e 12).
- [ ] Os testes antigos da suíte continuam passando (D37).
- [ ] Revisões `arquiteto`, `seguranca` e `qa` feitas no PR, nessa ordem; medição do tempo do PBKDF2 no celular dela registrada (mostrar "Abrindo..."; piso de 300 mil só com aval do `seguranca`).

Exigências 6, 7 e 9 (salvar antes de trancar, bloqueio ao esconder, campos de PIN e código) entram nos critérios da E2-F2-H1 e H2; a 2, na E2-F7-H1.

#### Dívidas da E2-F1-H1 distribuídas (aceite do `produto`, 17/12)

Critérios que as histórias abaixo herdam das revisões do PR da E2-F1-H1 (somam aos já previstos; cada um com teste do `qa`):

- [ ] **E2-F2-H1**: recusa PIN óbvio (000000, 123456, 111111, sequências e repetições) e explica em linguagem simples; a tela mede o PBKDF2 no celular dela e mostra "Abrindo..." se passar de ~1 s.
- [ ] **E2-F2-H2**: freio de tentativas de PIN errado (espera crescente, que não zera ao recarregar a página); qualquer erro inesperado do cofre (inclusive `TypeError`) vira mensagem fixa de "não foi possível abrir", sem detalhe e sem travar a tela.
- [ ] **E2-F4-H2 e H3** (texto livre): avisa quando o registro se aproxima do limite de 1,4 MB e não deixa perder o que foi escrito; mensagem em linguagem simples.
- [ ] **E2-F3-H2**: se o envelope estiver quebrado, a restauração da cópia é a saída (usa a cópia `terapia-quebrada` guardada pelo cofre, sem apagá-la antes); a cópia de terapia sempre pede o código de recuperação.
- [ ] **E2-F3-H3** (nova): cobre "envelope quebrado sem saída" e "perdi PIN e código": apagar só com confirmação dupla, limpando também `terapia-quebrada`, e avisando que não dá para desfazer.
- [ ] **E3-F4-H1 (terapia na nuvem)**: o que for para a nuvem sai já cifrado e continua precisando do código de recuperação para abrir em outro aparelho; a nuvem nunca vê PIN, código nem texto aberto.

#### Dívidas da E2-F2-H1 distribuídas (aceite do `produto`, 17/12)

- [ ] **E2-F2-H2**: o botão Voltar do Android (e o gesto de voltar) nos passos do código e da conferência abre a mesma pergunta ("Sair sem proteger?" / "Voltar e recomeçar?") em vez de descartar sozinho; tem teste automatizado. Se a H2 ficar grande, isso vira a história E2-F2-H5.
- [ ] **E2-F2-H2**: substitui o estado provisório "Entrar com o PIN chega em breve" e o texto "não guarde nada de verdade" (este só sai quando a E2-F3-H2, a cópia, estiver pronta).
- [ ] **E2-F2-H2**: se a tela da H2 precisar de `el()`/`botao()` (hoje só em `telas/terapia.js`), o `arquiteto` decide em uma linha se vão para um arquivo comum; sem duplicar.
- [ ] **E2-F2-H2**: quando a criação do cofre achar um cofre já existente (outra aba), a tela diz "Já havia uma terapia protegida neste aparelho. O código que você acabou de anotar não vale; use o PIN e o código antigos." (hoje só volta a "Terapia protegida").
- Tempo do PIN no celular dela: menos de 1 s, nada a fazer; de 1 a 3 s, aceito ("Abrindo..."); mais de 3 s, `arquiteto` e `seguranca` decidem sobre as iterações do PBKDF2.
- Se ela reportar que o Chrome oferece "Salvar senha" no PIN: abrir E2-F2-H1b (impedir o navegador de oferecer salvar o PIN), prioridade alta, `seguranca` revisa. Se achar o número pequeno do código difícil de ler: abrir E2-F2-H5b (D53).
- Ordem ajustada (decisão do `produto`): E2-F2-H2, depois E2-F3-H3 (apagar e recomeçar, é a saída de um cofre de teste ou quebrado), depois H3, H4 e E2-F3-H2. Nenhuma história da E2-F4 antes da H2 e da cópia (E2-F3-H2).

Ponta solta aceita: sem o PIN e sem o código (e sem cópia), a terapia não tem como ser recuperada; isso é o preço da proteção e a tela do código (E2-F2-H1) precisa dizer isso com clareza. O cofre dormente (sem tela) não tem risco: só funciona quando algo o chama e não guarda nada ainda.

### Critérios de aceite: E2-F2-H1 "Criar o PIN da terapia e anotar o código de recuperação" (detalhada pelo `produto`, 17/12)

Como usuária, quero criar um PIN de 6 números para a aba Terapia e anotar no papel um código de recuperação, para que meus registros fiquem protegidos e eu não perca tudo se esquecer o PIN. (Dados de terapia são sensíveis: nada de terapia, PIN ou código em texto aberto, log ou storage.) Fluxo completo, forte. Cita D16, D45, D46, D47, as exigências 9, 10 e 11 e o veto 4 do `seguranca`; herda a dívida "recusa de PIN óbvio e medição do PBKDF2" da E2-F1-H1.

**Ordem segura (decidida pelo `produto`):** o PIN e o código ficam só na memória da tela. O cofre (`criarCofre`, que grava as duas fechaduras juntas) só é chamado depois que ela digitou o código de volta e acertou. Assim nunca existe cofre sem código anotado, e cancelar ou fechar o app no meio não deixa nada gravado. Não há decisão de negócio pendente: é consequência da D46.

**Entrega:** 1 PR (cerca de 3h, cabe). Se o `dev` achar grande, 2 partes nesta ordem, as duas seguras: **parte 1 de 2** = regras puras (recusa de PIN óbvio, normalização, passos do fluxo) e telas de explicação e PIN, que terminam em "Continuar" sem gravar nada; **parte 2 de 2** = tela do código, confirmação digitada, criação do cofre e estado final. Nunca inverter (a parte 2 não pode ir ao ar sem a parte 1).

Caminho e conteúdo
- [ ] Na aba Terapia, sem cofre criado, aparece "Proteger minha terapia" no lugar do "Em breve" (botão de no mínimo 48 px). Com cofre já existente, a aba não oferece criar de novo nem sobrescreve (mostra só o estado do último item).
- [ ] Antes do PIN, um texto curto e simples diz: o que é o PIN; que a terapia fica "protegida por PIN e criptografia no aparelho"; que o PIN protege contra quem mexe no app, não contra quem copia os arquivos do navegador (D45); e que, sem o PIN, sem o código e sem cópia, a terapia não se recupera (D16). Sem "inviolável", "ninguém acessa" nem "criptografia forte" (veto 4).
- [ ] Ela digita 6 números e digita de novo para confirmar; se forem diferentes, mensagem simples ("Os dois PINs são diferentes. Tente de novo.") e o campo é limpo.
- [ ] Letras, espaços e colados que não sejam 6 números são recusados com mensagem simples; o campo aceita só dígitos.
- [ ] PIN óbvio é recusado com explicação simples e sem culpa (000000, 123456, 111111 e demais repetições, sequências crescentes e decrescentes como 654321 e 234567; lista numa função pura, fácil de ampliar).
- [ ] Ao confirmar o PIN, aparece "Aguarde..." (botão desligado, sem toque duplo) enquanto o app deriva as chaves (3 PBKDF2); o tempo no celular dela é medido e registrado no PR (se passar de ~1 s, o texto vira "Abrindo..." como na E2-F1-H1; piso de 300 mil iterações só com aval do `seguranca`).

Código de recuperação
- [ ] O código é gerado só depois do PIN aceito, com o gerador da E2-F1-H1 (24 caracteres, alfabeto de 32, grupos de 4).
- [ ] Aparece em tela cheia, uma única vez, com texto simples: anotar no papel, guardar como documento, quem tiver o código abre a terapia sem o PIN, não tirar print nem salvar no celular. Aviso bem visível: "Sem o PIN, sem o código e sem cópia, a terapia não se recupera."
- [ ] Sem botão copiar, baixar, compartilhar ou imprimir; o código não é selecionável por toque longo (CSS) e fica fora de qualquer campo de formulário.
- [ ] Para continuar, ela digita o código de volta. A comparação normaliza (maiúsculas, sem hífens e espaços); erro mostra mensagem simples e deixa tentar de novo, sem revelar qual caractere errou.
- [ ] Só quando o código digitado confere o cofre é criado e gravado (`criarCofre` com PIN, `tipo: 'pin6'` e código). Falha na criação mostra mensagem fixa e simples ("Não foi possível proteger agora. Nada foi gravado. Tente de novo."), sem detalhe do erro, e um cofre anterior (se houver) fica como estava.
- [ ] Cancelar ("Voltar"/"Cancelar") em qualquer passo, trocar de aba, esconder o app ou recarregar não grava nada e descarta PIN e código da memória; ela recomeça do zero (código novo a cada tentativa, o antigo nunca volta).
- [ ] Ao confirmar, o código sai do DOM (nó removido, não escondido) e as variáveis de PIN e código são zeradas; o código não vai para variável global, `console.*`, URL, hash, title, localStorage nem sessionStorage (exigência 10, veto 3).

Campos e acessibilidade
- [ ] Campos de PIN: `type="password"`, `inputmode="numeric"`, `autocomplete="off"`, `autocorrect="off"`, `spellcheck="false"`, sem `<form>` com envio e sem campo de usuário (exigência 9); se o Chrome ainda oferecer salvar senha, usar `type="text"` com `-webkit-text-security`, e o `frontend` registra o que viu no PR.
- [ ] Campo de digitar o código de volta: sem autopreenchimento, sem autocorreção, `spellcheck="false"`, normalização ao conferir.
- [ ] Celular: alvos de toque de 48 px, teclado numérico no PIN, nada cortado em tela pequena; vale o guia `docs/design.md` e o artefato Design (D23).
- [ ] Teclado e leitor de tela: tudo alcançável por Tab, foco vai para o título ou primeiro campo de cada passo, erros e "Aguarde..." avisados por `aria-live`, rótulos reais nos campos, código lido em grupos de 4, contraste conforme o guia.
- [ ] Textos montados com `textContent` (nunca `innerHTML` e afins, exigência 11).

Depois de criar
- [ ] Mostra "Terapia protegida" e uma frase de que registrar o dia vem nas próximas etapas. Mínimo possível: entrar de novo com o PIN é a E2-F2-H2; até lá, recarregar tranca e a aba mostra "Terapia protegida. Entrar com o PIN chega em breve". O texto avisa que ainda não é hora de guardar nada de verdade.

Testes e fechamento
- [ ] Tem teste automatizado do `qa`, sem DOM: recusa de PIN (óbvios, tamanho, não numérico, repetição, sequências) e normalização do código; passos do fluxo (PIN diferente volta, código errado não cria, código certo cria); `criarCofre` não é chamado antes da confirmação nem ao cancelar; cofre criado abre com o PIN e com o código digitado; nenhuma saída de console e nada de PIN ou código em localStorage ou sessionStorage (exigências 11 e 12); varredura sem `innerHTML` e afins.
- [ ] Testes antigos da suíte continuam passando (D37); `dev` e `frontend` rodam antes de abrir o PR.
- [ ] Revisões `arquiteto`, `seguranca` e `qa` no PR, nessa ordem; tempo do PBKDF2 no celular dela anotado no PR.

Pontas soltas (registradas pelo `produto`)
- Entre H1 e H2 ela não consegue entrar de novo depois de recarregar: por isso as duas histórias devem ser mergeadas em seguida, sem a terapia aparecer como "pronta".
- "Esqueci o PIN" (E2-F2-H3) e "Apagar e recomeçar" (E2-F3-H3) já cobrem o ciclo; nada novo a criar.

Para o `design` desenhar (telas e estados da aba Terapia, só desta história):
1. Aba Terapia sem cofre: convite "Proteger minha terapia" (substitui "Em breve").
2. Explicação: o que é o PIN, a proteção e a perda; Continuar e Voltar.
3. Criar PIN: campo de 6 números; estados vazio, digitando, erro de PIN óbvio, erro de tamanho ou letras, botão desligado.
4. Confirmar PIN: campo, erro "diferentes".
5. "Aguarde..." / "Abrindo..." durante a derivação (botão desligado).
6. Código de recuperação em tela cheia: grupos de 4, aviso "sem PIN, sem código e sem cópia, a terapia não se recupera", sem copiar/baixar; botão "Anotei, continuar".
7. Digitar o código de volta: campo, erro, tentar de novo, Voltar (avisa que o código será outro se recomeçar).
8. Falha ao proteger: mensagem fixa e Tentar de novo.
9. "Terapia protegida" (estado final desta história, provisório).
10. Aba com cofre já existente (trancada, provisório até a H2).

### Critérios de aceite: E2-F2-H2 "Entrar na aba Terapia com o PIN" (detalhada pelo `produto`, 17/12)

Como usuária, quero entrar na aba Terapia digitando meu PIN, e que ela tranque sozinha quando eu me afastar, para que ninguém que pegue meu celular leia minha terapia. (Dados de terapia são sensíveis: nada de terapia, PIN ou código em texto aberto, log ou storage; nada de terapia na tela depois de trancar.) **Fluxo completo, modelo forte.** Cita D43 (tranca com 1 min fora ou 10 min parada), D44, D45, D47, D52, as exigências 3 a 11 e os vetos 2, 3 e 4 do `seguranca`; herda as dívidas da E2-F1-H1 e da E2-F2-H1 que citam a H2.

Nota sobre a D43: a proposta do `arquiteto` dizia 5 min parada; vale a decisão da usuária, **10 min parada e 1 min fora**.

**Entrega recomendada: 2 PRs, nesta ordem (decisão do `produto`).** A história tem muita coisa de segurança e uma tela nova; dividir deixa a revisão do `seguranca` mais atenta.
- **Parte 1 de 2 (entrar e trancar):** campo de PIN, erro simples, "Voltar" do Android nos passos do código, aviso de cofre já existente, mensagem fixa para erro inesperado, destrancada provisória com "Trancar agora", salvar antes de trancar, tirar tudo do DOM ao trancar, esconder o app some com a terapia da tela e tranca ao recarregar. Cerca de 2h.
- **Parte 2 de 2 (freio e tempo):** espera crescente após erros (grava no aparelho), tranca com 1 min fora e 10 min parada, conferência de hora ao voltar, telas "esperando" e "tentativas". Cerca de 1h.
- Segurança da divisão: a parte 1 sozinha já é segura para ir ao ar porque o cofre ainda não guarda nada de verdade (registros só na E2-F4) e o texto "não guarde nada de verdade" continua. Mesmo assim, a parte 2 deve ser mergeada logo em seguida, antes da E2-F3-H3 e de qualquer registro. Nunca inverter. Se o `dev` achar que cabe em 1 PR (3h), pode entregar junto; a parte 2 nunca vai sem a 1.

Entrar (parte 1)
- [ ] Com cofre existente e trancado, a aba Terapia mostra o cadeado, "Terapia protegida" e o campo do PIN (6 números), no lugar do provisório "Entrar com o PIN chega em breve". Sem humor, datas, contagens nem "último registro" (documento do `arquiteto`, item 3).
- [ ] O campo é igual ao da E2-F2-H1 (exigência 9): `type="password"`, `inputmode="numeric"` (teclado numérico), `autocomplete="off"`, `autocorrect="off"`, `spellcheck="false"`, sem `<form>` com envio, sem campo de usuário; aceita só dígitos; botão "Entrar" desligado enquanto faltar número ou durante a abertura (sem toque duplo).
- [ ] PIN certo abre o cofre (`abrirComPin`) e mostra a aba destrancada (ver abaixo). Durante a derivação aparece "Aguarde..." (ou "Abrindo..." se passar de ~1 s, D52); o campo é limpo e a variável do PIN zerada ao terminar, certo ou errado.
- [ ] PIN errado mostra uma frase simples e igual sempre ("PIN incorreto. Tente de novo."), sem dizer quantos dígitos acertou nem se o cofre existe ou está quebrado além do que a tela já mostra, e limpa o campo. Nada vai para console, URL, storage.
- [ ] Qualquer erro inesperado do cofre (inclusive `TypeError`, cofre quebrado no meio) vira a mensagem fixa "Não foi possível abrir agora. Tente de novo.", sem detalhe, sem travar a tela e sem apagar nada (dívida da E2-F1-H1).
- [ ] Cofre quebrado continua mostrando "Não foi possível ler os dados da terapia neste aparelho. Nada foi apagado." (já existe); sem campo de PIN nesse estado.
- [ ] "Esqueci o PIN" aparece como link (alvo de 48 px) e leva a uma tela curta "Em breve" com "Voltar"; ele só funciona de verdade na E2-F2-H3.
- [ ] Alvos de toque de 48 px, nada cortado em tela pequena, foco vai para o campo ao entrar na tela, erros e "Aguarde..." avisados por `aria-live`, rótulo real no campo, contraste do guia `docs/design.md` e do artefato Design (D23).
- [ ] Textos montados com `textContent` (nunca `innerHTML` e afins, exigência 11).

Aba destrancada (parte 1, provisória)
- [ ] Mostra só "Terapia protegida" (cadeado aberto), uma frase de que registrar o dia vem nas próximas etapas, o aviso "ainda não guarde nada de verdade" (sai só com a E2-F3-H2, a cópia) e o botão "Trancar agora" (48 px). Sem registros, sem lista, sem humor.
- [ ] "Trancar agora" tranca na hora: chama `trancar()` do cofre e volta à tela do PIN.

Trancar (parte 1: o que tranca e como)
- [ ] Ao trancar, por qualquer motivo, tudo da terapia sai do DOM (nós removidos, não escondidos), os campos são esvaziados e as variáveis da tela são zeradas; a chave é descartada (`trancar()`). Nada fica em variável global, console, URL, hash, title, localStorage ou sessionStorage (exigências 7, 8, vetos 3 e 4).
- [ ] Salvar antes de trancar (exigência 6): se houver texto pendente, ele é cifrado e gravado (`gravarDados`) com a chave ainda viva e só depois a chave é descartada. Se a gravação falhar, o texto não é perdido em silêncio: a tela avisa com mensagem fixa e não tranca sem antes mostrar o aviso, exceto ao esconder o app (aí tranca mesmo assim e o aviso aparece ao voltar). Nesta história ainda não há campo de texto; o gancho de "salvar antes" fica pronto e testado com dado de teste, e a E2-F4 liga os campos reais a ele.
- [ ] Esconder o app (`visibilitychange`, `pagehide`; `pageshow` ao voltar), sair da aba Terapia ou recarregar: o conteúdo some da tela na hora e o cofre fica trancado ao voltar. Sem promessa sobre miniatura dos recentes nem sobre captura de tela (exigência 7).
- [ ] Recarregar a página sempre volta trancado (a chave só existe na memória).

Voltar do Android nos passos do código (parte 1, dívida da E2-F2-H1)
- [ ] O botão Voltar do Android (e o gesto de voltar) nos passos do código de recuperação e da conferência abre a mesma pergunta já existente ("Sair sem proteger?" / "Voltar e recomeçar?") em vez de descartar sozinho; responder "continuar" mantém o passo e o mesmo código, responder "sair" descarta PIN e código da memória. Tem teste automatizado. (Se a parte 1 ficar grande, isso vira a história E2-F2-H5.)

Cofre já existente em outra aba (parte 1, dívida da E2-F2-H1)
- [ ] Se, ao confirmar o código na criação, o cofre já existir (outra aba o criou), a tela diz "Já havia uma terapia protegida neste aparelho. O código que você acabou de anotar não vale; use o PIN e o código antigos." e leva à tela do PIN; nada é sobrescrito, e o PIN e o código novos são descartados da memória.

Freio de tentativas (parte 2, exigência da E2-F1-H1)
- [ ] A cada 5 erros seguidos o app obriga a esperar: 30 s, 1 min, 5 min, 15 min, e fica em 15 min (proposta do `arquiteto`; os números ficam numa lista fácil de mudar num só lugar). Acertar o PIN zera o contador.
- [ ] O contador e a hora em que a espera termina ficam guardados no aparelho (`localStorage`, chave própria da terapia, ex.: `minhaRotina:terapia-freio`) como **texto aberto sem segredo**: só dois números (erros seguidos, quando libera). Nunca guarda PIN, tentativa digitada nem dado da terapia (veto 3). Recarregar a página, fechar e abrir o app não zera a espera.
- [ ] Durante a espera, a tela "esperando" mostra o cadeado, "Muitas tentativas. Tente de novo em mm:ss." com contagem regressiva, e o campo e o botão ficam desligados; ao chegar a zero o campo volta sozinho. O relógio usa a hora guardada (`Date.now()`), por isso mexer na página não adianta além do que o app já aceita (o freio é só da tela, como diz o `seguranca`; ele não protege contra quem copia os arquivos).
- [ ] Se o relógio do aparelho voltar para antes do início da espera (hora mudada), a espera vale por inteiro a partir de agora, e nunca fica negativa nem passa de 15 min.
- [ ] Tela "tentativas": a partir do 3º erro, uma frase simples avisa quantos erros faltam antes da espera ("Mais 2 tentativas antes de esperar."), sem dizer nada sobre o PIN. A terapia nunca é apagada por erros (decisão do `seguranca`).
- [ ] Dado quebrado ou apagado do freio (texto qualquer, números absurdos) não trava a usuária: é tratado como "sem erros" e substituído; a conta de espera tem teto de 15 min.
- [ ] Mesmo trancada por espera, "Esqueci o PIN" continua visível (a H3 decide o resto).

Bloqueio automático, D43 (parte 2)
- [ ] Com o cofre aberto: **1 minuto fora** (app escondido, outra aba do navegador, tela apagada) ou **10 minutos parada** (sem toque nem tecla com a aba aberta) tranca sozinho. Os dois tempos ficam como constantes nomeadas num só lugar, fáceis de mudar, e o teste lê os mesmos valores.
- [ ] Ao voltar ao app (`visibilitychange`, `pageshow`), o cofre confere a hora com `Date.now()` contra o momento em que saiu e o último toque; se passou do limite, tranca antes de mostrar qualquer coisa. Isso vale também se o Android congelou o app e o relógio de cronômetro atrasou.
- [ ] Voltar antes de 1 minuto mantém destrancado e reinicia a contagem de parada; nenhum toque conta para sair do estado de "fora".
- [ ] Mudar a hora do aparelho para trás não prolonga o tempo aberto: se `Date.now()` ficar menor que o último registro, o cofre tranca (por segurança).
- [ ] Trocar para outra aba do app (Dia, Áreas...) tira a terapia da tela na hora; a chave segue a regra do 1 minuto fora.

Dia e terapia trancada (fora desta história)
- [ ] Nada novo na tela do Dia: o que ela mostra com a terapia trancada (D44: só "Hoje tem sessão", sem pauta nem humor) é da F5 e **não entra aqui**. Esta história só garante que nada da terapia vaza para as outras abas.

Testes e fechamento
- [ ] Tem teste automatizado do `qa`: PIN certo abre, errado não, erro inesperado vira mensagem fixa; `trancar()` descarta a chave e tudo que depende dela falha; salvar antes de trancar grava o dado pendente e falha com aviso se não gravar; contagem do freio (5 erros, sequência de esperas, teto, zera ao acertar, sobrevive ao recarregar, dado quebrado, relógio para trás); bloqueio por tempo (1 min fora, 10 min parada, voltar antes, congelado, relógio para trás) com relógio simulado e valores lidos das constantes; Voltar do Android nos passos do código; cofre já existente na criação; nada de PIN, código nem terapia em localStorage ou sessionStorage (só os dois números do freio, em texto aberto); nenhuma saída de console; varredura sem `innerHTML` e afins (exigências 11 e 12).
- [ ] Testes antigos da suíte continuam passando (D37); `dev` e `frontend` rodam antes de abrir o PR.
- [ ] Revisões `arquiteto`, `seguranca` e `qa` no PR, nessa ordem. O `arquiteto` decide em uma linha se `el()` e `botao()` vão para um arquivo comum (dívida da E2-F2-H1), sem duplicar. Linguagem: "protegida por PIN e criptografia no aparelho", nunca "inviolável" nem "ninguém acessa" (veto 4); o texto de explicação continua dizendo que o PIN protege contra quem mexe no app, não contra quem copia os arquivos do navegador (D45).


#### Pontas soltas da parte 1 (aceite do `produto`, 17/12)

- [ ] **Parte 2 de E2-F2-H2**: voltar à aba Terapia (inclusive depois de "Ir para o Dia") em menos de 1 minuto não pede o PIN; depois disso pede. O aviso de trancar volta a falar do tempo ("Ela tranca sozinha depois de um tempo sem usar ou quando você fica um tempo fora do app"). Ver D55.
- [ ] **Parte 2 de E2-F2-H2**: teste automatizado de que cofre quebrado não conta como PIN errado no freio e continua sem campo de PIN.
- [ ] **Parte 2 de E2-F2-H2**: ao voltar trancada, a faixa de recado é lida pelo leitor de tela e o foco continua no campo do PIN.
- [ ] **E2-F2-H3**: o botão Voltar do Android na tela "Esqueci o PIN" volta para a tela do PIN, sem sair da aba; tem teste automatizado.


#### Pontas soltas da E2-F2-H2 inteira (aceite do `produto`, 17/12)

Estado da E2 (19/12, atualizado no aceite do PR 68): 6 de 17 histórias feitas (cofre, criar PIN e código, entrar com PIN e trancar, apagar e recomeçar, esqueci o PIN, aviso de limpar o navegador); mais a E2-F2-H5 (pequena, nova), que eleva o total para 18. Falta cerca de 21h30. Ainda NÃO guardar dado real de terapia: o aviso só sai quando a E2-F3-H2 (cópia) estiver mergeada (D57; E2-F2-H3 e E2-F3-H1 já cumpridas). Ordem seguinte: E2-F3-H2, E2-F2-H4 (e a E2-F2-H5, pequena, quando der); só então E2-F4, com as exigências 1 e 2 do `seguranca` como condição de entrada.

- [ ] **E2-F3-H3**: o caminho "Apagar e recomeçar" fica visível na tela do PIN, na tela de espera e na tela "Esqueci o PIN", para ela nunca ficar presa até 15 minutos sem saída. Tem teste automatizado.
- [ ] **E2-F3-H3**: apagar zera também o freio (contador e hora de liberar) e a chave de recado, para o cofre novo nascer sem espera herdada. Tem teste automatizado.
- [ ] **E2-F3-H3**: enquanto a E2-F2-H3 não existe, a tela "Esqueci o PIN" (hoje "Em breve") passa a oferecer "Apagar e recomeçar" com a frase "Se quiser, dá para apagar a terapia deste aparelho e começar de novo. Isso não pode ser desfeito."
- [ ] **E2-F3-H2**: os dois textos "Por enquanto, não guarde nada de verdade aqui" só saem quando E2-F3-H3, E2-F2-H3, E2-F3-H1 e E2-F3-H2 estiverem mergeadas. O `qa` confere por busca no código.

#### Notas da parte 2, revisão do seguranca 17/12

- [ ] **E2-F4-H1**: o gancho obterPendente (hoje devolve null) tem de ler de uma variável em memória ou do campo, de forma síncrona (não pode ser assíncrono antes do desenhar, porque a tela é esvaziada logo depois do afastar()); tem teste com pendente de verdade: esconder, trancar por tempo e falha na gravação.
- [ ] **E2-F2-H3**: checar o acesso ao armazenamento com try (localStorage pode lançar erro em navegador com armazenamento bloqueado; hoje a tela inteira falharia ao montar), como o cofre já faz; o caminho do código no 'Esqueci o PIN' não pode virar atalho em volta do freio: erros dele contam e as mensagens são fixas.
- Condição de segurança da parte 1: CUMPRIDA pela parte 2 (seguranca 17/12). Antes de ela guardar dado real, nesta ordem: E2-F3-H3 (apagar e recomeçar), E2-F2-H3 (esqueci o PIN), E2-F3-H1 (aviso de limpar o navegador), E2-F3-H2 (cópia); só então o texto 'não guarde nada de verdade' sai.

Condição de segurança (veto/condição do `seguranca`, 17/12)
- [ ] CONDIÇÃO: a parte 1 pode ir ao ar antes da parte 2 só enquanto o cofre guarda dado de teste (a tela mantém 'Por enquanto, não guarde nada de verdade aqui'); nenhuma história de registro real (E2-F4 em diante) entra antes de a parte 2 ser mergeada e revista pelo seguranca; a parte 2 precisa de freio persistente (não zera ao recarregar), conferência do Date.now() ao voltar (exigência 7) e bloqueio por tempo.
- Dívida (E2-F2-H4, trocar o PIN): fluxo-entrar.js só valida PIN de 6 números; se a fechadura passar a tipo 'senha', usar cofre.tipoDoPin(). O qa mantém teste de que o freio da parte 2 não conta 'cofre-quebrado' como PIN errado e de que a mensagem do inesperado continua fixa.

Pontas soltas (registradas pelo `produto`)
- Ciclo fechado: ela cria o PIN (H1), entra com ele (esta), mas ainda não recupera se esquecer (E2-F2-H3), nem apaga e recomeça (E2-F3-H3), nem faz cópia (E2-F3-H2). A ordem já registrada é H2, E2-F3-H3, H3, H4, E2-F3-H2; nenhum registro real (E2-F4) antes disso.
- Sem decisão de negócio nova: a D43 já definiu os tempos e a D44 já definiu o que o Dia mostra. Nenhuma pergunta para a usuária. O freio de 5 erros com espera de 30 s a 15 min é proposta técnica já aprovada pelo `seguranca` (estava na proposta do `arquiteto`); a usuária só vai sentir se errar o PIN muitas vezes.

Para o `design` desenhar (só desta história):
1. Entrar: cadeado, "Terapia protegida", campo de 6 números, "Entrar", link "Esqueci o PIN"; estados vazio, digitando, erro de PIN, erro inesperado, "Aguarde..." / "Abrindo...".
2. Esperando: contagem regressiva, campo e botão desligados.
3. Tentativas: aviso "Mais N tentativas antes de esperar".
4. Destrancada (provisória): "Terapia protegida", frase de próximas etapas, aviso de não guardar nada de verdade, "Trancar agora".
5. "Esqueci o PIN: em breve" com Voltar.
6. Aviso "Já havia uma terapia protegida neste aparelho..." (aba criada em outra aba).

### Critérios de aceite: E2-F3-H3 "Apagar a terapia deste aparelho e recomeçar" (detalhada pelo `produto`, 18/12)

Aceita em 18/12 (PR 64). Ajustes de texto nas pontas soltas abaixo.

Como usuária, quero poder apagar a terapia deste aparelho e começar de novo, mesmo se esqueci o PIN e o código ou se o cofre quebrou, para nunca ficar presa sem saída. (Dados de terapia são sensíveis: a ação é destrutiva e **não pode ser desfeita**; nada de terapia, PIN ou código em texto aberto, log ou storage, nem durante nem depois.) **Fluxo completo** (E2, dados e terapia; modelo forte para o código do apagar e a revisão do `seguranca`, médio para a tela). Cita D43, D44, D45, D47, D56, D57, as exigências 5, 7, 8 e 11 e os vetos 3 e 4 do `seguranca`; herda as dívidas da E2-F1-H1 ("envelope quebrado sem saída", "perdi PIN e código") e as pontas soltas da E2-F2-H2.

**Entrega:** 1 PR (cerca de 1h30, cabe). Não precisa dividir. Ordem segura de implementação, nesta sequência (cada passo já testado antes do próximo):
1. **Função de apagar no cofre** (`app/js/terapia/cofre.js` + freio): única porta para apagar; descarta a chave da memória, remove `minhaRotina:terapia-quebrada`, depois `minhaRotina:terapia` (o envelope) e por último `minhaRotina:terapia-freio`; confere por leitura que as três chaves sumiram; devolve sucesso ou falha fixa. Sem tela ainda.
2. **Estado e regras do fluxo** (puros, sem DOM): passos do apagar, quando é permitido, o que acontece em falha.
3. **Telas** (aviso, confirmação, sucesso, falha) e **ligação nos quatro lugares** (PIN, espera, "Esqueci o PIN", cofre quebrado).
4. **Troca dos textos**: "Esqueci o PIN: em breve" vira a oferta de apagar; o texto "Por enquanto, não guarde nada de verdade aqui" **continua** (só sai com E2-F3-H1, H2 e a E2-F2-H3).
5. Testes do `qa` e revisões no PR (`arquiteto`, `seguranca`, `qa`, nessa ordem).

Por que essa ordem de apagamento: se algo falhar no meio, o pior caso é sobrar uma cópia ou o freio, nunca um cofre sem freio com dados vivos. Um cofre ainda inteiro mantém o freio. Se só o freio sobrar depois do envelope apagado, a tela tenta de novo e a falha é dita com clareza (ver "Falha").

Onde aparece o caminho "Apagar e recomeçar" (só com a terapia **trancada ou quebrada**, nunca destrancada)
- [x] Tela do PIN: link "Apagar e recomeçar" (alvo de 48 px), discreto mas sempre visível, abaixo de "Esqueci o PIN"; não compete com o botão "Entrar".
- [x] Tela de espera por erros: o link continua ligado durante toda a contagem (é a saída; ela nunca fica presa até 15 min).
- [x] Tela "Esqueci o PIN" (hoje "Em breve"): o "Em breve" sai e entra a frase "Se quiser, dá para apagar a terapia deste aparelho e começar de novo. Isso não pode ser desfeito." com o botão "Apagar e recomeçar" e "Voltar". O texto sobre o código de recuperação continua na E2-F2-H3 (não promete o que não existe).
- [x] Tela de cofre quebrado ("Não foi possível ler os dados da terapia neste aparelho. Nada foi apagado."): passa a oferecer "Apagar e recomeçar" além do texto atual; continua sem campo de PIN.
- [x] Com a terapia destrancada, o caminho **não aparece em lugar nenhum** e a função de apagar recusa agir se o cofre estiver aberto (defesa dupla: tela e código). Para apagar, ela tranca primeiro. Tem teste automatizado.
- [x] O Voltar do Android (e o gesto) em qualquer passo do apagar volta um passo, sem apagar, e do primeiro passo volta à tela de onde veio, sem sair da aba; tem teste automatizado.

Texto claro e honesto (linguagem simples, sem culpa, sem "inviolável" nem "ninguém acessa", veto 4)
- [x] Primeira tela, título "Apagar a terapia deste aparelho?". Diz o que **será apagado**: a terapia guardada neste aparelho, o PIN e o código de recuperação que valiam para ela, a cópia de segurança que o app guarda se o cofre quebrar, o controle de tentativas de PIN e qualquer outro rastro da terapia neste aparelho.
- [x] Diz o que **não será apagado**: a cópia da terapia que ela exportou e guardou em arquivo (esse arquivo continua só com ela e ainda pede o código); as tarefas, as áreas e o Dia **não são tocados**.
- [x] A frase de cópia **não promete o que ainda não existe**: enquanto a E2-F3-H2 (cópia) não estiver mergeada, o texto diz "A cópia da terapia em arquivo chega em breve; por isso, por enquanto, ainda não guarde nada de verdade aqui." Com a E2-F3-H2 pronta, o texto vira a sugestão "Se você tiver uma cópia da terapia, guarde-a antes de apagar" e leva à restauração/cópia (esse ajuste é da E2-F3-H2, que deve procurar a frase por busca no código).
- [x] Aviso forte, visível e em destaque (não só cor, também texto e ícone): **"Isso não pode ser desfeito."** Sem o PIN, sem o código e sem cópia, o que foi apagado não volta.
- [x] Linguagem sem tom de culpa ("Tudo bem esquecer o PIN. Dá para recomeçar.") e sem pedir o PIN em nenhum passo (ela pode tê-lo esquecido; pedir o PIN aqui tiraria a saída).
- [x] Depois de apagar, o texto lembra: "A nova terapia terá PIN e código de recuperação novos. Os antigos deixam de valer."

Confirmação dupla (decisão do `produto` e do `design`, sem pergunta à usuária)
- [x] **Passo 1:** a tela de aviso acima, com dois botões: **"Não apagar"** (primário, destaque, 48 px, é o que recebe o foco inicial) e **"Continuar"** (secundário). Nada é apagado aqui.
- [x] **Passo 2:** segunda tela: "Para confirmar, digite APAGAR". O botão "Apagar agora" fica desligado até o campo conter a palavra (aceita minúsculas e ignora espaços nas pontas; compara por função pura; acento não precisa ser tratado, a palavra APAGAR não tem acento); "Não apagar" continua primário. Texto: "Depois disso a terapia deste aparelho some para sempre."
- [x] Por que digitar a palavra e não "segurar o botão": segurar é difícil com toque trêmulo, não funciona bem com leitor de tela e é fácil de acionar sem querer num celular; digitar exige intenção, funciona com teclado e leitor de tela, e não depende de coordenação fina. Duas telas só com "Continuar" seriam passadas no automático. O campo usa `autocomplete="off"`, `autocorrect="off"`, `autocapitalize="characters"`, `spellcheck="false"`, sem `<form>` com envio, e **não** é `type="password"`.
- [x] A palavra a digitar fica numa constante num só lugar (fácil de mudar), e o teste lê a mesma constante.
- [x] Sair e voltar (trocar de aba, esconder o app, recarregar) reinicia no passo 1: confirmação nunca fica "meio pronta" guardada; nada disso vai para storage.
- [x] Botão "Apagar agora" sem toque duplo: ao primeiro toque todos os botões desligam e aparece "Apagando..."; um segundo toque, Enter repetido ou clique duplo não dispara uma segunda execução (trava por estado "ocupado", teste com chamadas simultâneas).

Durante a espera do freio e o freio em si
- [x] Apagar continua possível durante a espera por erros (é a saída) e não exige esperar a contagem acabar.
- [x] **Avaliação de segurança (registrada pelo `produto`, para o `seguranca` conferir):** apagar não burla o freio de um jeito que ajude um invasor. O freio existe para impedir que alguém adivinhe o PIN pela tela e **leia** a terapia (D56). Apagar **destrói** os dados e não os revela: quem usa o caminho de apagar fica sem nada para ler e ganha um cofre vazio e um PIN novo escolhido por ele. O custo é que quem pegar o celular destrancado pode apagar a terapia dela (perda, não vazamento); isso é aceito porque a terapia na nuvem e a cópia em arquivo (E2-F3-H2, E3) são a proteção contra perda, e porque o mesmo invasor já poderia limpar os dados do navegador. Fica registrado como decisão do `produto` (nova D58) com o parecer do `seguranca`.
- [x] A confirmação em duas etapas e a palavra APAGAR são a barreira contra apagar sem querer (e contra criança ou toque no bolso); não são barreira contra o invasor, e a tela não promete isso.

Depois de apagar
- [x] Mostra um recado curto e simples ("Pronto. A terapia deste aparelho foi apagada.") e leva ao convite "Proteger minha terapia" (E2-F2-H1), com o aviso de que o novo cofre terá PIN e código novos.
- [x] Ficam zerados: o cofre (`minhaRotina:terapia`), a cópia `minhaRotina:terapia-quebrada`, o freio (contador e hora de liberar, `minhaRotina:terapia-freio`), a chave de recado e qualquer estado das telas de entrada. O cofre novo nasce **sem espera herdada** e sem erros contados.
- [x] Nada da terapia, do PIN, do código ou do que ela digitou (inclusive a palavra APAGAR) fica no DOM (nós removidos, não escondidos), em variável global, em memória do módulo (chave descartada, `trancar()` antes), em console, URL, hash, title, localStorage ou sessionStorage.
- [x] O aviso "ainda não guarde nada de verdade" continua visível, pois as condições da D57 (E2-F2-H3, E2-F3-H1, E2-F3-H2) ainda não foram cumpridas.
- [x] Outra aba aberta com a terapia destrancada não recria o cofre apagado: a gravação sem envelope falha com mensagem fixa e tranca (um gravar nunca "ressuscita" o que foi apagado). Tem teste automatizado.

Falha, erro inesperado e apagamento pela metade
- [x] Se qualquer passo do apagamento falhar (armazenamento bloqueado, erro inesperado), a tela mostra uma mensagem fixa e simples ("Não foi possível apagar tudo agora. Tente de novo. Nada foi mexido além do que já foi apagado."), sem detalhe do erro, sem console, e **fica no passo do apagar com "Tentar de novo"**. Apagar é seguro de repetir (idempotente): chaves que já sumiram não geram erro.
- [x] Depois da função de apagar, ela **confere por leitura** que as três chaves sumiram; só então mostra sucesso. Se alguma sobrar, é falha.
- [x] Enquanto sobrar qualquer resto, a aba **não oferece** "Proteger minha terapia" (não cria cofre novo por cima de resto), e o estado "apagando pela metade" é tratado como cofre ainda existente ou quebrado, sempre com "Apagar e recomeçar" disponível. Tem teste automatizado de falha simulada em cada um dos três passos.
- [x] Acesso ao armazenamento sempre com `try` (como o cofre já faz); armazenamento bloqueado vira a mensagem fixa, nunca tela quebrada.

Acessibilidade e textos
- [x] Alvos de toque de 48 px; nada cortado em tela pequena; o foco vai para o título (passo 1) ou o campo (passo 2) ao entrar; erros, "Apagando..." e sucesso avisados por `aria-live`; rótulos reais; contraste conforme `docs/design.md` e o artefato Design (D23).
- [x] Botão destrutivo ("Apagar agora") com visual claramente diferente do primário, mas nunca como a ação de destaque da tela.
- [x] Textos montados com `textContent` (nunca `innerHTML` e afins, exigência 11).

Testes e fechamento
- [x] Tem teste automatizado do `qa`: apagar remove `terapia`, `terapia-quebrada` e `terapia-freio` (e o recado); varredura de localStorage e sessionStorage depois do apagar **sem nenhuma chave de terapia** (prefixo `minhaRotina:terapia*`) e sem PIN, código nem a palavra digitada; a chave não existe mais em memória (`estaAberto()` falso e `lerDados()` falha); apagar com o cofre aberto é recusado; cofre quebrado é apagado junto com a cópia `terapia-quebrada`; apagar durante a espera funciona e o cofre novo nasce sem espera; falha simulada em cada passo (mensagem fixa, nada pela metade que apareça como cofre novo, repetir funciona); clique duplo executa uma só vez; confirmação em dois passos (sem o passo 2 nada apaga; palavra errada não apaga; reiniciar volta ao passo 1; Voltar do Android); o link aparece nos quatro lugares e em nenhum lugar com a terapia destrancada; gravar sem envelope não recria o cofre; nenhuma saída de console; varredura sem `innerHTML` e afins (exigências 11 e 12); depois de apagar dá para criar um cofre novo com PIN e código novos e o PIN antigo não abre.
- [x] Testes antigos da suíte continuam passando (D37); `dev` e `frontend` rodam antes de abrir o PR.
- [x] Revisões `arquiteto`, `seguranca` e `qa` no PR, nessa ordem; o `seguranca` confere a avaliação "apagar não burla o freio" e a ordem de apagamento.

Pontas soltas (registradas pelo `produto`)
- Ciclo fechado: esquecer PIN e código, ou cofre quebrado, deixa de ser beco sem saída (apaga e recomeça). A volta "restaurar a cópia depois de apagar" só existe com a E2-F3-H2; por isso o texto não promete cópia antes disso e o aviso de não guardar nada de verdade continua.
- Quando a E2-F3-H2 ficar pronta, a tela de apagar deve oferecer o caminho para restaurar a cópia no lugar do "chega em breve" (critério já registrado acima, a ser cumprido naquela história).
- Quem pegar o celular destrancado pode apagar a terapia (perda, não leitura): aceito e a registrar como D58 na hora do aceite; mitigado pela cópia em arquivo (E2-F3-H2) e pela nuvem (E3).

Perguntas de negócio para a usuária: **nenhuma**. A escolha da confirmação (aviso em duas telas, digitando APAGAR) é de design e produto, sem impacto de privacidade que ela sinta no dia a dia.

Para o `design` desenhar (só desta história):
1. Link "Apagar e recomeçar" na tela do PIN, na tela de espera e no cofre quebrado.
2. "Esqueci o PIN" com a frase e o botão de apagar.
3. Passo 1: "Apagar a terapia deste aparelho?" (o que apaga, o que não apaga, "Isso não pode ser desfeito.", "Não apagar" e "Continuar").
4. Passo 2: campo "digite APAGAR", botão "Apagar agora" desligado e ligado, "Não apagar".
5. "Apagando..." (tudo desligado).
6. Sucesso, com o convite "Proteger minha terapia" e o lembrete de PIN e código novos.
7. Falha com "Tentar de novo".


#### Pontas soltas da E2-F3-H3 (aceite do `produto`, 18/12)

- [ ] **E2-F4-H1** (condição de entrada): as exigências 1 e 2 do `seguranca` (gravar só se o envelope ainda é o do cofre aberto; reler o envelope depois do `await` ao abrir) estão pagas antes de qualquer registro. Tem teste automatizado (aba B com chave antiga não grava e o cofre novo continua legível). As dívidas do `arquiteto` (aba B com chave na memória; mensagem enganosa `cofre-ja-existe` com resto de apagamento) têm prioridade baixa e são pagas junto.
- [ ] **E2-F3-H1**: o convite "Proteger minha terapia" mostrado depois de apagar também diz "Por enquanto, não guarde nada de verdade aqui" enquanto a E2-F3-H2 não estiver mergeada. Tem teste automatizado.
- [ ] **E2-F3-H2**: troca `FRASE_COPIA` (em `fluxo-apagar.js`) por "Se você tiver uma cópia da terapia, guarde-a antes de apagar", com caminho para restaurar; avisa também que uma cópia antiga em arquivo continua abrindo com o código antigo. Tem teste automatizado.
- Dívida técnica (arquiteto, 18/12): textos de apagar espalhados fora de `TEXTOS_APAGAR`; reunir na constante quando houver outra mexida em `telas/terapia-apagar.js` (por exemplo na E2-F3-H2).

### Critérios de aceite: E2-F2-H3 "Esqueci o PIN: entrar com o código de recuperação e criar PIN novo" (`produto`, 18/12)

**História:** Como usuária, quero entrar com o código de recuperação que anotei no papel e criar um PIN novo, para não perder minha terapia se eu esquecer o PIN.

**Classificação:** fluxo completo (dados sensíveis de terapia, PIN e segredos; D20). Cabe em **1 PR** (estimativa 3h). Se o `dev` passar de ~3h, divide: parte 1 de 2 (lógica sem tela, `entrada.aposRedefinir()` e testes com o cofre real) e parte 2 de 2 (telas, Voltar/Esc e textos). Agente: `dev` e `frontend` (forte); `design` (médio) desenha antes; `qa` (médio) escreve os testes. Lembrete à equipe: **terapia é dado sensível**; nada de PIN, código ou texto da terapia em console, URL, título ou armazenamento aberto.

**Decisões do `produto` (técnicas ou pequenas, sem pergunta à usuária; o `seguranca` confere na revisão):**
1. **Freio compartilhado com o PIN** (mesmo contador e mesmas esperas de 30 s, 1, 5 e 15 min). Motivo: a regra "o caminho do código não vira atalho em volta do freio" fica simples e testável (um contador só, nada para somar errado); com contadores separados, quem pega o celular teria o dobro de tentativas por rodada. Para ela, o custo é pequeno: errar o código 5 vezes por engano de digitação gera só 30 s de pausa e o "Apagar e recomeçar" continua ligado. Só conta o erro de verdade do cofre (`segredo-errado`); código curto demais, vazio ou com letra fora do alfabeto não vai ao cofre e **não conta** (nada foi testado), mas mostra a mesma mensagem fixa.
2. **O código de recuperação continua o MESMO depois** (não gira): o PIN novo troca só a fechadura do PIN, a chave dos dados não muda. Gerar código novo é a E2-F7-H1 (exige o PIN e gira a chave); fazer isso aqui exigiria outro fluxo de "anote e digite de volta" e dobraria a história. A tela diz isso com clareza. O `seguranca` confirma na revisão que não precisa girar já nesta história (risco aceito: o código acabou de ser digitado neste aparelho; quem já viu o papel continua com acesso até a E2-F7-H1). Registrar como decisão (próximo número livre em `docs/decisoes.md`) no aceite.
3. **Dois passos para o código certo, cofre sempre fechado entre eles**: o passo 1 confere o código com `cofre.abrirComCodigo` e **tranca na hora** (`cofre.trancar()`); o código fica só na memória do fluxo; o passo 3 chama `redefinirPinComCodigo(código, PIN novo)` (que abre o cofre só depois de gravar). Custa duas derivações (cerca de 1 a 2 s no total, com "Aguarde..." e "Abrindo..."), mas nunca existe cofre aberto sem PIN novo. Se for ruim no celular dela, o `arquiteto` pode propor uma função única; não bloqueia.
4. **Pergunta de negócio à usuária: nenhuma.** O que ela sente (código primeiro, código continua o mesmo, aviso do papel) já está decidido aqui por produto e não muda privacidade em relação ao que ela já aceitou (D16, D45, D46).

**Ordem segura de implementação (o `dev` segue nesta ordem; cada passo com teste antes do próximo):**
1. `qa`: teste de contrato com o **cofre real** (criar, trancar, `redefinirPinComCodigo`, PIN novo abre, PIN antigo recusado, código antigo ainda abre, falha na gravação deixa o PIN antigo valendo). Sem tela.
2. `dev`: `app/js/terapia/fluxo-esqueci.js` (sem tela): passos `codigo`, `verificando`, `pin`, `confirmar`, `salvando`, `falha`; recebe cofre, freio e validação de PIN por injeção, como `fluxo-entrar.js`. Devolve só motivos (`espera`, `incorreto`, `inesperado`, `ocupado`...), nunca o erro do cofre.
3. `dev`: `entrada.aposRedefinir()` em `fluxo-entrar.js` (abre a terapia, começa o bloqueio por tempo, zera o freio só depois de gravar, respeita "escondeu no meio") e `criarFreioDoAparelho` com `try` no acesso ao `localStorage`.
4. `design`: telas no artefato Design (D23) antes do `frontend`.
5. `frontend`: tela do código (novo arquivo `telas/terapia-esqueci.js`, para não inchar `terapia-entrar.js`), depois PIN novo e confirmação reaproveitando `criarCampoPin`, faixa de sucesso na terapia aberta.
6. `frontend`: Voltar do Android, Esc, esconder o app e sair da aba.
7. `qa`: teste de varredura (sem `innerHTML`, console, nada em storage), a suíte inteira e as telas.
8. Revisões `arquiteto`, `seguranca` e `qa` no PR, nessa ordem; depois o aceite do `produto`.

#### Tela e textos

- [ ] A tela "Esqueci o PIN" (hoje só oferece "Apagar e recomeçar") passa a pedir **primeiro o código de recuperação**. Ordem na tela: título, frase de acolhimento, campo do código, botão principal "Continuar", "Voltar" e, **por último, "Apagar e recomeçar"** (última saída, com a frase "Se você perdeu o código também, dá para apagar a terapia deste aparelho e começar de novo. Isso não pode ser desfeito."). "Apagar e recomeçar" continua ligado em todos os estados (inclusive durante a espera).
- [ ] Textos (fixos, sem culpa): "Tudo bem, isso acontece. Digite o código de recuperação que você anotou no papel."; ajuda "O código tem 24 caracteres (letras e números). Pode digitar com ou sem espaços e hífens, em maiúsculas ou minúsculas. As letras ficam escondidas enquanto você digita."; aviso honesto "Quem tem o código abre sua terapia sem o PIN. Guarde o papel em lugar seguro." Nenhuma palavra de culpa ("erro seu", "você errou") nem de susto.
- [ ] O campo aceita 24 caracteres com minúsculas, espaços e hífens (usa `normalizarCodigo` de `recuperacao.js`; não duplicar a regra). Limite de digitação folgado (como na conferência da criação, 40) para caber os hífens.
- [ ] Atributos do campo (exigência 9; igual à conferência do código da H1): `type="password"` (letras escondidas e o teclado não aprende a palavra), `autocomplete="off"`, `autocorrect="off"`, `autocapitalize="off"`, `spellcheck="false"`, rótulo real "Código de recuperação", `aria-describedby` apontando para a ajuda e para a faixa de aviso, **sem `<form>`**, sem `name` e sem campo de usuário. Sem botão de copiar, de colar especial nem de mostrar o código.
- [ ] Alvos de toque de 48 px; nada cortado em tela pequena; foco no campo do código ao entrar na tela (no título se o campo estiver desligado); o foco volta ao campo depois de erro; avisos de erro, de espera, "Aguarde..." e "Abrindo..." em região `aria-live`; contraste conforme `docs/design.md` e o artefato Design (D23).

#### Erros do código e freio (o caminho do código NÃO é atalho)

- [ ] Código errado (vai ao cofre e volta `segredo-errado`) mostra **uma mensagem única e fixa**: "Esse código não confere. Confira o papel e tente de novo." A mesma mensagem vale para código vazio, curto, longo ou com caracteres fora do alfabeto (esses nem vão ao cofre e não contam no freio). Nunca diz qual caractere ou grupo está errado, nem quantos acertou.
- [ ] O erro do código **conta no mesmo freio persistente do PIN** (mesma chave `minhaRotina:terapia-freio`, mesmas esperas). Na 5ª tentativa errada (somando PIN e código) vem a espera de 30 s, e a tela é a mesma de espera já aprovada ("Muitas tentativas. Tente de novo em 0:30.", "Isso é só uma pausa. Sua terapia está protegida e nada foi apagado."). A frase "Mais N tentativas antes de esperar." também aparece na tela do código.
- [ ] Durante a espera, **o campo do código e o "Continuar" ficam desligados**; "Voltar" e "Apagar e recomeçar" continuam ligados. Recarregar a página não zera a espera. Quando a espera acaba, o campo volta e recebe o foco.
- [ ] Qualquer outro erro do cofre (cofre quebrado, `TypeError`, armazenamento bloqueado, falta de memória) vira **uma mensagem fixa diferente** ("Não foi possível conferir agora. Tente de novo."), sem detalhe, sem console, sem travar a tela, e **não conta** no freio (como no PIN). Cofre quebrado não oferece o "Esqueci o PIN" (a tela do cofre quebrado continua só com "Apagar e recomeçar").
- [ ] Clique duplo, Enter repetido e toques seguidos no "Continuar" fazem **uma só chamada** ao cofre; durante "Aguarde..." tudo fica desligado.
- [ ] Código certo durante a espera **não abre nada**: o freio vem antes de tudo e o cofre nem é chamado. O freio também é conferido de novo logo antes da gravação do PIN novo (se outra aba pôs a espera no meio, tudo é descartado e volta à tela de espera).

#### Código certo, PIN novo e conclusão

- [ ] Código certo: a tela mostra "Código conferido. Agora escolha um PIN novo." e passa ao passo do PIN novo; o cofre **fica trancado** nesse intervalo (`estaAberto()` falso).
- [ ] PIN novo: 6 números, **mesma regra de PIN óbvio** (000000, 123456, sequências e repetições recusados, com as mesmas mensagens de `MENSAGENS_PIN`), depois "Repita o PIN novo" com a mesma regra de "os dois PINs são diferentes". Reaproveita `criarCampoPin` e `pin-regras.js` (nada de regra duplicada). O tipo da fechadura nova é sempre `pin6` (senha longa é da E2-F2-H4).
- [ ] Ao confirmar, usa `redefinirPinComCodigo(código, PIN novo)`. **Só depois de gravar** o PIN novo: a terapia abre, o bloqueio por tempo começa e o freio é zerado. Mostra "Aguarde..." e "Abrindo..." (D52) e tem clique duplo bloqueado.
- [ ] Se falhar no meio (gravação recusada, armazenamento cheio ou bloqueado, qualquer erro): **nada fica pela metade**. O PIN antigo continua valendo, o cofre continua trancado, a mensagem é fixa ("Não foi possível criar o PIN novo. Seu PIN antigo continua valendo e nada foi apagado.") e há "Tentar de novo" e "Voltar". Se o código deixar de conferir nessa última etapa (outra aba o trocou), vale a mensagem do código errado e conta no freio.
- [ ] Ao concluir, a terapia aberta mostra uma faixa (lida pelo leitor de tela): "PIN novo criado. Sua terapia está aberta." com a frase de apoio **"Seu código de recuperação continua o mesmo. Guarde o papel em lugar seguro: quem tem o código abre sua terapia."** O texto não promete código novo (isso é a E2-F7-H1). O PIN novo vale a partir daí, o antigo não abre mais, o código continua abrindo.
- [ ] Se ela esconder o app **durante** o "Aguarde..." da gravação, o PIN novo termina de gravar (vale), a terapia **tranca em seguida** e a tela do PIN mostra "PIN novo criado. Entre com ele." Sem terapia aberta por trás de tela escondida.
- [ ] Limpeza: PIN novo, confirmação e código saem da memória do fluxo e dos campos ao terminar (certo, errado, falha ou cancelar); campos limpos a cada passo. O código nunca fica em estado global, `localStorage`, `sessionStorage`, URL, título ou console.

#### Voltar, Esc, esconder o app e bloqueio por tempo

- [ ] O botão **Voltar do Android** (e o gesto) na tela "Esqueci o PIN" volta para a tela do PIN, sem sair da aba e sem perder nada do PIN antigo; nos passos seguintes recua um passo (confirmação para PIN novo; PIN novo para o código, **descartando o código da memória**, que precisa ser digitado de novo); durante "Aguarde..." não faz nada. Usa a guarda do histórico (`guarda-voltar.js`) sem ligar e desligar em seguida (aviso do arquivo); tem teste automatizado.
- [ ] **Esc** faz o mesmo que o Voltar em cada passo (já existe só para a tela inicial do "Esqueci").
- [ ] Esconder o app ou trocar de aba **descarta tudo**: código, PIN novo e confirmação saem da memória e dos campos, e a tela volta ao PIN (o PIN antigo continua valendo). Ao voltar, ela precisa digitar o código de novo.
- [ ] O bloqueio por tempo (1 min fora, 10 min parada, D43/D55) continua valendo para a terapia aberta depois do PIN novo, como depois de entrar com o PIN.
- [ ] O "Esqueci o PIN" continua só quando o cofre existe e está trancado e legível; com a terapia aberta ele não aparece.

#### Armazenamento bloqueado (exigência herdada da parte 2)

- [ ] O acesso ao `localStorage` em `criarFreioDoAparelho` e em quem monta a tela é feito com `try`: navegador com armazenamento bloqueado **não derruba a tela**; o freio passa a valer só na memória da página e a tela mostra a mensagem fixa de "não foi possível abrir agora". Tem teste automatizado com `localStorage` que lança erro.

#### Testes e fechamento

- [ ] **Tem teste automatizado do `qa`**, com o **cofre real** (não de mentira): criar o cofre, trancar, "esqueci", código certo (em minúsculas, com espaços e com hífens), PIN novo abre, PIN antigo é recusado, o código continua abrindo e a chave dos dados é a mesma (dados antigos continuam legíveis); código errado conta no freio e na 5ª tentativa errada (somando erros de PIN) vem a espera com os segundos certos; erros de PIN e de código somam no mesmo contador; durante a espera o código certo é recusado **sem chamar o cofre**; depois da espera o código certo funciona; relógio para trás; código curto/vazio/fora do alfabeto não conta e mostra a mesma mensagem; cofre quebrado não oferece o "Esqueci" e `dados-corrompidos` não conta; `TypeError` do cofre vira a mensagem fixa e não conta; falha simulada na gravação do PIN novo (PIN antigo continua valendo, cofre trancado, repetir funciona); clique duplo executa uma só vez; esconder o app durante a gravação; esconder ou trocar de aba descarta tudo; Voltar do Android e Esc em cada passo; nada de PIN, código ou terapia em `localStorage`/`sessionStorage` (só os dois números do freio); nenhuma saída de console; varredura sem `innerHTML` e afins (exigências 11 e 12); `localStorage` bloqueado; a tela de "Esqueci o PIN" não tem `<form>` e o campo tem os atributos acima; texto "em breve" e "Em breve" não existem mais na tela.
- [ ] Testes antigos da suíte continuam passando (D37); `dev` e `frontend` rodam antes de abrir ou atualizar o PR.
- [ ] Revisões `arquiteto`, `seguranca` e `qa` no PR, nessa ordem. O `seguranca` confere: freio compartilhado, que o código não gira, o cofre fechado entre os passos, a limpeza da memória e a linguagem (nada de "inviolável", "ninguém acessa" ou "criptografia forte"; veto 4).

#### Pontas soltas (registradas pelo `produto`)

- Ciclo fechado desta história: esquece o PIN, volta pelo código, cria PIN novo e entra. Se perdeu o PIN **e** o código, a saída é "Apagar e recomeçar" (E2-F3-H3, já pronta e agora última opção na mesma tela).
- O texto "Por enquanto, não guarde nada de verdade aqui" **não sai nesta história**: continua até E2-F3-H1 e E2-F3-H2 estarem mergeadas (D57). O `qa` confere por busca no código que ele ainda existe.
- Quem esqueceu o PIN e tem o papel por perto continua com o mesmo código; trocar o código é a E2-F7-H1 (pode ficar para o fim, já registrado). Quando existir, o "Esqueci o PIN" não muda.
- Dívida herdada (E2-F2-H4): se a fechadura passar a ser `senha`, a tela do código e do PIN novo devem usar `cofre.tipoDoPin()`; hoje só existe `pin6`.
- **Aceite (`produto`, 18/12, PR 66): recomendado.** Dívidas decididas: (a) frase "Mais N tentativas" só a partir do 3º erro, igual ao PIN: mantida (D60); (b) convite de instalar sem `try` virou a história E2-F2-H5; (c) `ehSegredoErrado` duplicada entra nos critérios da E2-F2-H4: uma função só, com teste; (d) telas testadas só por leitura do código: D61 (roteiro manual no celular antes da E2-F4). Também fica como dívida técnica pequena (arquiteto 1.2, 1.3, 4.1, 5.2, 6.1): reunir quando houver outra mexida em `terapia-esqueci.js` e `terapia.js`.
- Para o `design` desenhar (só desta história): (1) "Esqueci o PIN" com o campo do código, ajuda, aviso do papel, "Continuar", "Voltar" e "Apagar e recomeçar" por último; (2) erro do código (mensagem fixa e "Mais N tentativas"); (3) espera (campo desligado, apagar ligado); (4) "Aguarde..." e "Abrindo..."; (5) PIN novo e "Repita o PIN novo"; (6) falha ao criar o PIN novo com "Tentar de novo"; (7) faixa de sucesso na terapia aberta com a frase de que o código continua o mesmo; (8) recado "PIN novo criado. Entre com ele." na tela do PIN.

### Critérios de aceite: E2-F2-H4 "Trocar o PIN" (`produto`, 19/12)

**História:** Como usuária, quero trocar o PIN da minha terapia quando eu quiser (por exemplo, se alguém viu eu digitar), para continuar protegida sem perder nada.

**Classificação:** fluxo completo (PIN, segredos e terapia; D20). Cabe em **1 PR** (cerca de 2h), sem partes. Agentes: `design` / médio (tela), `dev` e `frontend` / forte, `qa` / médio (testes). **Não precisa do `arquiteto` para desenhar a solução**: a API `trocarPin` já existe e foi revisada, e a tela segue o molde do "Esqueci o PIN". Ele só revisa o PR (inclusive a função única `ehSegredoErrado`). `seguranca` revisa. Lembrete à equipe: **terapia é dado sensível**; nada de PIN em `localStorage`, `sessionStorage`, URL, título ou console.

**Decisões do `produto` (pequenas, sem pergunta à usuária):**
1. **Pede o PIN atual.** A terapia já está aberta, mas o PIN atual é exigido porque (a) o cofre exige (`trocarPin(pinAtual, pinNovo)`) e não há como trocar sem ele; (b) protege contra quem pega o celular com a terapia aberta e troca o PIN para trancá-la para fora. O custo para ela é um campo a mais, uma vez por troca. O PIN atual errado **conta no mesmo freio** do PIN e do código (senão a troca viraria um jeito de adivinhar o PIN sem freio).
2. **Freio:** erro do PIN atual soma no freio persistente (`minhaRotina:terapia-freio`, mesmas esperas); durante a espera, campos e "Continuar" ficam desligados; troca com sucesso **zera o freio** (igual ao "Esqueci o PIN").
3. **Código de recuperação não muda** e continua abrindo a terapia; a tela diz isso. Trocar o código é a E2-F7-H1.
4. **Só PIN de 6 números.** Senha longa fica fora (D45 já decidiu: 6 números agora, `tipo` da fechadura deixa a porta aberta). Não há pergunta de negócio nova.

#### Onde fica e como começa

- [ ] Botão **"Trocar o PIN"** na terapia **aberta** (junto de "Baixar cópia da terapia"). Não aparece na terapia trancada, na tela do PIN, na de espera nem na do cofre quebrado.
- [ ] A tela de troca tem **só versão celular + notebook** (padrão do artefato Design, D23; sem versão tablet à parte), com alvos de toque de 48 px, nada cortado em tela pequena, foco no primeiro campo ao entrar e região `aria-live` para avisos.
- [ ] Passos: (1) "PIN atual"; (2) "PIN novo"; (3) "Repita o PIN novo". Reaproveita `criarCampoPin` e `pin-regras.js`; **a regra de PIN óbvio é a mesma** da criação (000000, 123456, sequências e repetições recusados, com as mesmas mensagens de `MENSAGENS_PIN`) e "os dois PINs são diferentes" igual. PIN novo igual ao atual é recusado com mensagem fixa ("Escolha um PIN diferente do atual."), sem gravar nada.
- [ ] Tipo da fechadura: a tela usa `cofre.tipoDoPin()` para saber quantos dígitos pedir; hoje só existe `pin6` e a fechadura nova é sempre `pin6`. Se vier outro tipo, a tela mostra a mensagem fixa "Não foi possível trocar o PIN agora." e não grava nada (tem teste).

#### Erros, freio e falha sem perder nada

- [ ] PIN atual errado (`segredo-errado`) mostra **uma mensagem única e fixa** ("Esse PIN não confere. Tente de novo."), conta no freio e mostra "Mais N tentativas antes de esperar." só a partir do 3º erro (D60). Na 5ª tentativa errada (somando PIN, código e troca) vem a espera de 30 s com a tela de espera já aprovada.
- [ ] Qualquer outro erro (cofre quebrado, armazenamento cheio ou bloqueado, `TypeError`) vira **mensagem fixa diferente** ("Não foi possível trocar o PIN. Seu PIN atual continua valendo e nada foi apagado."), sem detalhe, sem console, **não conta** no freio, com "Tentar de novo" e "Voltar". **Nada fica pela metade:** depois de falha o PIN antigo abre, a terapia e os registros continuam legíveis, e o código continua abrindo (teste com o cofre real e falha simulada na gravação).
- [ ] Clique duplo, Enter repetido e toques seguidos fazem **uma só chamada** a `trocarPin`; durante "Aguarde..." tudo fica desligado.
- [ ] Freio conferido de novo logo antes de gravar; se outra aba pôs espera no meio, descarta tudo e volta à tela de espera.
- [ ] **Unificar `ehSegredoErrado`:** uma função só, num módulo comum, usada por `fluxo-entrar.js`, `fluxo-esqueci.js` e pela troca; as cópias antigas somem. Tem teste que prova que o freio só conta `segredo-errado` (e **não** `cofre-quebrado`, nem erro inesperado), e que a mensagem do inesperado continua fixa (dívida registrada na parte 2).

#### Sucesso e estado do cofre

- [ ] Sucesso: o PIN novo vale a partir daí, **o antigo não abre mais**, o código de recuperação continua abrindo, os dados não são recifrados e continuam legíveis (mesma chave). A terapia fica aberta, o bloqueio por tempo continua, e a faixa (lida pelo leitor de tela) diz "PIN trocado. Sua terapia continua aberta." com "Seu código de recuperação continua o mesmo."
- [ ] **A tela confere `estaAberto()` depois de `trocarPin`** (condição do `seguranca`): se a aba estava defasada ou o cofre trancou no meio, o PIN novo **valeu**, mas a tela vai ao PIN com "PIN trocado. Entre com o PIN novo." e nunca mostra terapia aberta por trás. O mesmo vale se ela esconder o app durante o "Aguarde...".
- [ ] **Cópia antiga:** o arquivo de cópia baixado antes da troca continua abrindo com o código; ao restaurá-lo ela cria PIN novo (já é assim). A tela de sucesso não precisa dizer isso; o texto da cópia (E2-F3-H2) continua correto. Tem teste: cópia gerada antes da troca ainda restaura com o código.
- [ ] Limpeza: PIN atual, novo e confirmação saem da memória e dos campos ao terminar (certo, errado, falha ou cancelar) e a cada passo.

#### Voltar, Esc e esconder o app

- [ ] Botão **Voltar do Android** (e o gesto) na tela de troca volta à terapia aberta sem trocar nada; nos passos seguintes recua um passo (PIN novo volta ao atual, **descartando o PIN novo**); durante "Aguarde..." não faz nada. Usa `guarda-voltar.js` sem ligar e desligar em seguida; tem teste. **Esc** faz o mesmo.
- [ ] Esconder o app ou trocar de aba descarta tudo; como o bloqueio por tempo pode trancar a terapia, ao voltar vale o que o cofre disser (aberta: volta à terapia aberta, sem faixa; trancada: tela do PIN).

#### Texto

- [ ] Título próprio para a tela de falha da restauração (hoje reaproveitado de outra tela, dívida do PR 71): "Não foi possível restaurar a cópia", com o mesmo corpo de hoje. Tem teste de texto.
- [ ] Linguagem sem culpa e sem exagero: nada de "inviolável", "ninguém acessa" ou "criptografia forte" (veto 4).

#### Testes e fechamento

- [ ] **Tem teste automatizado do `qa`**, com o **cofre real**: troca certa; PIN antigo recusado depois; PIN novo abre; código continua abrindo; dados legíveis; PIN atual errado conta no freio (5ª = espera 30 s); PIN óbvio e confirmação diferente recusados; PIN novo igual ao atual recusado; falha simulada na gravação mantém o PIN antigo e os dados; aba defasada tranca e a tela vai ao PIN; clique duplo faz uma só chamada; Voltar e Esc em cada passo; nada de PIN em `localStorage`/`sessionStorage` (só os dois números do freio); sem console; varredura sem `innerHTML` e afins; sem `<form>`; atributos do campo como no PIN (`type="password"`, `autocomplete="off"`, rótulo real); `localStorage` bloqueado não derruba a tela; `ehSegredoErrado` única.
- [ ] Testes antigos continuam passando (D37); `dev` e `frontend` rodam antes de abrir ou atualizar o PR.
- [ ] Revisões `arquiteto`, `seguranca` e `qa` no PR, nessa ordem, e só depois o aceite do `produto`.

#### Pontas soltas (registradas pelo `produto`)

- Ciclo fechado: troca o PIN com a terapia aberta e entra de novo com ele. Se esquecer o PIN atual, o caminho já existe ("Esqueci o PIN", com o código). Se quiser trocar o código, é a E2-F7-H1.
- Senha longa em vez de 6 números: fica para depois (D45); só vira história se ela pedir.
- Para o `design` desenhar (só desta história): (1) botão "Trocar o PIN" na terapia aberta; (2) PIN atual; (3) PIN novo e repetir; (4) erros (PIN atual errado, PIN óbvio, diferentes, igual ao atual); (5) espera; (6) "Aguarde..."; (7) falha com "Tentar de novo"; (8) faixa de sucesso; (9) recado "PIN trocado. Entre com o PIN novo." na tela do PIN. Versão celular e notebook.

### Critérios de aceite: E2-F3-H1 "Avisar que limpar o navegador apaga a terapia" (`produto`, 19/12)

**História:** Como usuária, quero ser avisada, com palavras simples, de que limpar o navegador, trocar de celular ou desinstalar o app apaga minha terapia, para eu saber que só uma cópia me protege disso.

**Classificação:** fluxo completo (toca em terapia e dados; D20), mesmo sendo só texto. Cabe em **1 PR** (1h30), sem partes. Agente: `frontend` (leve ou médio); `design` (leve) só confere onde o aviso cabe; `qa` (médio) escreve o teste; `arquiteto` e `seguranca` revisam no PR (revisões curtas). Lembrete à equipe: **terapia é dado sensível**; esta história não pode guardar nada novo.

**Decisões do `produto` (pequenas, sem pergunta à usuária):**
1. **Aviso fixo, sem "entendi" e sem dado novo.** Fica sempre visível nos lugares abaixo. Motivo: um "entendi" exigiria gravar um marcador no aparelho (dado novo, fora do que a D57 pede) e o aviso sumiria justo quando a usuária mais precisa dele, depois de limpar o navegador (o marcador também seria apagado). Texto fixo não pesa nem assusta.
2. **Três lugares, o mesmo texto base** (uma constante só, para não divergir): (a) tela "Como funciona a proteção" (o 5º bloco, depois de "Se perder os dois"); (b) convite "Proteger minha terapia", inclusive o mostrado depois de apagar; (c) terapia protegida (aberta), no lugar da frase atual, mantendo o resto. Não entra na tela do PIN nem na de espera (lá ela só quer entrar).
3. **Só texto: PR único**, sem lógica nova. Continua fluxo completo por tocar em terapia.
4. **Pergunta de negócio à usuária: nenhuma.** Recomendação (não bloqueia): o lembrete periódico "faz X dias que você não faz cópia" é a ideia da etapa de cópia (E2-F3-H2 e docs/terapia-seguranca.md, seção 5); não entra aqui.

#### Textos (fixos, sem culpa e sem exagero)

- [ ] Título do bloco: "Se você limpar o navegador". Frase: "Sua terapia fica só neste aparelho. Se você limpar os dados do navegador, trocar de celular ou desinstalar o app, ela some. O PIN e o código de recuperação não trazem de volta. Só uma cópia em arquivo ajuda, e ela chega na próxima etapa." Sem "cuidado!", sem "perigo", sem "você deve" e sem ponto de exclamação.
- [ ] Versão curta (convite e terapia aberta): "Sua terapia fica só neste aparelho. Limpar os dados do navegador, trocar de celular ou desinstalar o app apaga tudo, e o PIN e o código não recuperam isso. Só uma cópia, que chega em breve." Na terapia aberta, é uma faixa de aviso com ícone, lida pelo leitor de tela, sem tirar o botão "Trancar agora".
- [ ] A frase "ainda não guarde nada de verdade" **continua** em todos os lugares onde existe hoje (`terapia-entrar.js`, `terapia.js` na terapia aberta e `fluxo-apagar.js`), pois a E2-F3-H2 (cópia) e a E2-F2-H3 (esqueci o PIN) ainda não estão ambas mergeadas (D57). O texto novo **não promete** cópia pronta: diz "chega em breve" enquanto a E2-F3-H2 não existir; quando ela sair, ajusta este texto (critério dela).
- [ ] Correção junto: o bloco "O código de recuperação" hoje diz que o código "serve se você esquecer o PIN ou trocar de celular". Isso confunde com o aviso novo (só o código, sem cópia, não traz a terapia de um celular novo). Passa a dizer "serve se você esquecer o PIN" e, para trocar de celular, aponta para a cópia. O `qa` confere que a frase antiga não existe mais.
- [ ] Mesmo texto base nos três lugares, vindo de uma constante só (sem texto duplicado e sem `innerHTML`; vale a varredura da H3).

#### Tela pequena e acessibilidade (para o `design`)

- [ ] Em tela de 360 px de largura, o aviso cabe **sem rolagem horizontal** e **sem tapar** o botão principal; no convite, entra entre o texto e o botão "Proteger minha terapia"; na explicação é só mais um bloco, no mesmo estilo; na terapia aberta, uma faixa só (não empilhar com outras faixas: se houver a faixa de "PIN novo criado", o aviso vem depois dela).
- [ ] Contraste e tamanho conforme `docs/design.md` e o artefato Design (D23); o ícone de aviso é o já existente (`ICONE_AVISO`), sem cor como única pista. Alvos de toque dos botões continuam com 48 px.

#### Segurança e privacidade (para o `seguranca`)

- [ ] **Nenhum dado novo guardado**: sem `localStorage`, `sessionStorage`, cookie, `indexedDB` nem URL novos; sem "visto/entendi", sem contador. A suíte de varredura continua passando (só os dois números do freio em storage).
- [ ] Linguagem: nada de "inviolável", "100% seguro" ou promessa de recuperação; o texto não afirma que a nuvem ou a cópia já existem.

#### Testes e fechamento

- [ ] **Tem teste automatizado do `qa`**: (a) o texto base existe em uma constante e aparece nos três lugares (explicação, convite normal, convite depois de apagar e terapia aberta); (b) contém as três situações (limpar o navegador, trocar de celular, desinstalar) e a frase de que o PIN e o código não recuperam; (c) a frase "não guarde nada de verdade" continua nos três arquivos; (d) a frase antiga "ou trocar de celular" do bloco do código não existe; (e) nada novo em storage e nenhum `innerHTML`/console novo.
- [ ] Testes antigos da suíte continuam passando (D37); `frontend` roda antes de abrir ou atualizar o PR.
- [ ] Revisões `arquiteto`, `seguranca` e `qa` no PR, nessa ordem; depois o aceite do `produto`.

#### Pontas soltas (registradas pelo `produto`)

- Ciclo fechado: a usuária fica sabendo do risco, mas ainda **não tem a saída** (a cópia é a E2-F3-H2). Por isso a D57 mantém "não guarde nada de verdade" até a cópia estar mergeada; esta história sozinha não libera registros reais.
- Quando a E2-F3-H2 sair, o `qa` busca pelo texto base e o troca de "chega em breve" para o caminho real da cópia (já anotado nos critérios dela).
- O pedido de armazenamento persistente (`navigator.storage.persist()`) e o aviso "última cópia há X dias" de `docs/terapia-seguranca.md` (seção 5) ficam para a E2-F3-H2; não entram aqui.
- Aceite do `produto` (19/12, PR 68): critérios atendidos; `arquiteto` (ajustes feitos), `seguranca` (liberou) e `qa` (506 testes, conferido em 360 e 320 px). O `qa` achou e o `dev` corrigiu a tela "Terapia protegida" logo após criar o PIN, que estava sem o aviso (agora tem).
- **Entra na E2-F3-H2 (dívida de redação do `seguranca`, baixa)**: (a) a frase "vale a cópia em arquivo" fala da cópia como se já existisse: reescrever quando a cópia existir; (b) trocar "Só uma cópia, que chega em breve." por "Só uma cópia em arquivo ajuda, e ela chega em breve." enquanto a cópia não estiver pronta, e depois pelo caminho real da cópia; (c) o `qa` procura o texto base por busca no código e troca nos três lugares (explicação, convite e terapia aberta, incluindo a tela "Terapia protegida" logo após criar o PIN); (d) a H2 também pede `navigator.storage.persist()` e o lembrete "última cópia há X dias".
- Nota do aceite da E2-F3-H2 parte 1 (19/12): o `qa` achou que o botão na tela "Terapia protegida" sempre falhava (cofre trancado após criar); o `produto` decidiu removê-lo de lá (D63). O botão fica só na terapia aberta pelo PIN.
- Roteiro de conferência no celular (D61) deve incluir, no passo 2 (criar o PIN), a tela "Terapia protegida" logo depois de criar o PIN, com o aviso visível.
- Para o `design` desenhar (só desta história): (1) 5º bloco "Se você limpar o navegador" na explicação; (2) aviso curto no convite, com e sem a faixa de "terapia apagada"; (3) faixa de aviso na terapia aberta, com e sem a faixa de PIN novo.

### Critérios de aceite: E2-F3-H2 "Exportar e restaurar a cópia da terapia com o código" (`produto`, 19/12)

**História:** Como usuária, quero baixar uma cópia da minha terapia e, se perder o celular ou limpar o navegador, devolvê-la ao app com o código de recuperação, para não perder o que escrevi e poder usar a terapia de verdade.

**Classificação:** fluxo completo (terapia, segredos e dados; D20). Estimativa 3h. **Dividir em 2 PRs** (decisão do `produto`): (a) **parte 1 de 2, exportar** (~1h, o formato do arquivo, o botão e os textos); (b) **parte 2 de 2, restaurar** (~2h: telas, código, PIN novo, freio, substituição, e a retirada do aviso). Motivo: restaurar é a parte que mexe em segredo e em dado existente, e merece uma revisão só dela; exportar é pequeno e fixa o formato que o `seguranca` precisa aprovar antes. A D57 só é cumprida com as duas mergeadas: a frase "não guarde nada de verdade" sai **só na parte 2**. Agentes: `dev` (forte: formato, cofre, freio), `frontend` (médio: telas), `design` (médio: telas), `qa` (médio: testes com cofre real); `arquiteto` e `seguranca` revisam cada PR. **Terapia é dado sensível: o arquivo nunca pode ter texto aberto de terapia.**

**Decisões do `produto` (sem pergunta à usuária; nenhuma é decisão de negócio grande):**
1. **O que a cópia contém: só o que já está embaralhado, e só a fechadura do código.** O arquivo é separado da cópia comum dos dados (D33/D34, que continua texto aberto e sem terapia). Ele leva: versão, tipo ("copia-terapia"), a data em que foi feita (só o dia, para a tela mostrar "cópia de 19/12"), a fechadura do código e os dados cifrados. **A fechadura do PIN não vai no arquivo** (é a regra do `seguranca`: o que sai do aparelho só abre com o código; com o PIN de 6 números, quem achasse o arquivo o abriria testando PINs). Consequência boa: quem restaura sempre cria um **PIN novo**; não existe "PIN da cópia diferente do PIN daqui".
2. **Onde fica o botão de exportar: só com a terapia aberta (depois do PIN).** Texto: "Baixar cópia da terapia", ao lado de "Trancar agora" (48 px). Motivo: o arquivo é inútil sem o código, mas o botão só com a terapia aberta evita que alguém com o celular na mão baixe o arquivo e mantém a tela trancada sem nada além de entrar. Não fica no bloco "Meus dados" da tela Dia (separado de propósito, para ninguém confundir as duas cópias).
3. **Nome do arquivo: `minha-terapia-AAAA-MM-DD.json`** (a cópia comum continua `minha-rotina-...`). Nome muito diferente evita escolher o arquivo errado.
4. **Onde se restaura: só com a terapia trancada, sem cofre ou quebrada** (nunca com ela aberta). Três portas: (a) no convite "Proteger minha terapia" (celular novo ou navegador limpo): "Tenho uma cópia da terapia"; (b) na tela do PIN e na de cofre quebrado: "Restaurar uma cópia"; (c) na tela de apagar, no lugar do "chega em breve" (a frase da E2-F3-H3).
5. **Restaurar substitui a terapia deste aparelho, nunca mescla** (mesma regra da D34). Se já existe terapia aqui (aberta pelo PIN ou não), a tela diz com palavras simples: "Isto troca a terapia que está neste aparelho pela da cópia de DD/MM/AAAA. O que foi escrito depois dessa data e não está na cópia some. Não dá para desfazer." e pede confirmação, com foco em "Cancelar". Se o cofre está quebrado, a cópia `terapia-quebrada` **só é apagada depois de a restauração dar certo** (nunca antes).
6. **Caminho de restaurar (nesta ordem):** (1) escolher o arquivo; (2) o app confere o formato **antes de pedir qualquer segredo**; (3) digitar o código de recuperação do papel; (4) o app abre a cópia com o código; (5) se já houver terapia aqui, confirmação da substituição; (6) criar o PIN novo (digitar duas vezes, mesmas regras de PIN da E2-F2-H1) e confirmar; (7) grava e abre a terapia. Nada muda no aparelho antes do passo 7. Falha em qualquer passo: a terapia atual continua como estava.
7. **O código que vale depois é o da cópia.** Se o papel atual tem outro código (a cópia é de antes de uma troca de código, E2-F7-H1), o texto de sucesso diz: "Vale o código de recuperação desta cópia. Se você trocou de código depois, guarde o papel certo." (hoje a E2-F7-H1 ainda não existe, mas o texto já cabe.)
8. **Código errado conta no freio, o mesmo do PIN** (`minhaRotina:terapia-freio`, mesmas esperas, mesma frase "Mais N tentativas..." a partir do 3º erro, D60), igual ao "Esqueci o PIN". Motivo: restaurar não pode virar um jeito de adivinhar em volta do PIN; e o custo para ela é raro (5 erros seguidos). Uma restauração que **dá certo** zera os erros e cria PIN novo, como o "Esqueci o PIN". Em celular novo o freio nasce vazio, e isso é aceito (o freio é só da tela, D56).
9. **Restaurar não é atalho para ler a terapia atual:** a cópia só traz o que está no arquivo; nunca mostra nem compara o que há no aparelho. Quem tem celular destrancado, arquivo e código já tem tudo mesmo (D58); sem o código, o arquivo não abre.
10. **Lembrete "última cópia há X dias" e `navigator.storage.persist()` NÃO entram aqui: viram a história E2-F3-H4** (criada nesta data). Motivo: ambos guardam dado novo (uma data) ou pedem permissão ao navegador, o que pede decisão do `seguranca` à parte e deixaria a H2 grande demais. A D57 não depende da H4. Isso substitui o item (d) da dívida do `seguranca` na E2-F3-H1.
11. **Pergunta de negócio à usuária: nenhuma.** Recomendação (não bloqueia): ao baixar, sugerir guardar o arquivo **fora do celular** (e-mail para ela mesma ou computador), pois uma cópia que fica só no celular some junto com ele.

#### Parte 1 de 2: Exportar a cópia da terapia

- [ ] Função única no cofre (`cofre.js` ou módulo da terapia) que monta o texto da cópia a partir do envelope guardado, **sem precisar do PIN nem abrir os dados**, e que só funciona com o cofre aberto (recusa trancado, como `apagarTerapia`). O arquivo tem **exatamente** estes campos: versão, tipo, dia, `recuperacao` (fechadura) e `dados` (IV e texto cifrado). Sem `pin`, sem campos extras, sem nada em texto aberto.
- [ ] Tamanho máximo igual ao do envelope (2 MB). Falha fixa e simples ("Não consegui preparar a cópia. Sua terapia continua como estava.") se o cofre estiver quebrado ou o arquivo ficar grande; sem detalhe do erro, sem `console.*` com objeto de erro.
- [ ] Botão "Baixar cópia da terapia" só na terapia aberta pelo PIN (a tela "Terapia protegida" logo após criar o PIN está trancada e NÃO tem o botão, D63), 48 px, foco visível, rótulo lido pelo leitor de tela. Baixa `minha-terapia-AAAA-MM-DD.json` (dia do aparelho). O download não deixa **nada** no `localStorage`, `sessionStorage`, cookie, `indexedDB` ou cache; o endereço temporário do arquivo é liberado depois.
- [ ] Mensagem de sucesso (faixa lida pelo leitor de tela): "Cópia baixada: minha-terapia-AAAA-MM-DD.json. Confira na pasta Downloads. Ela só abre com o código de recuperação (o do papel); o PIN não abre a cópia. Guarde o arquivo fora do celular, se puder. Cópias antigas continuam abrindo com o código antigo, mesmo que você troque de código depois." Sem "100% seguro", sem "inviolável"; sem prometer que o arquivo abre (só a parte 2 prova isso).
- [ ] Aviso de limpar o navegador (E2-F3-H1): enquanto só a parte 1 estiver mergeada, o texto "chega em breve" muda para "Só uma cópia em arquivo ajuda; você já pode baixar uma aqui na terapia aberta. Para devolvê-la ao app, a restauração chega em breve." (a parte 1 não promete o que ainda não existe). A frase "não guarde nada de verdade" **continua**.
- [ ] **Tem teste automatizado do `qa`, com cofre real** (WebCrypto de verdade): cria cofre, exporta, e confere que (a) o JSON tem só os campos permitidos e **não tem `pin`**; (b) o texto da terapia escrita no cofre **não aparece** no arquivo; (c) o nome do arquivo segue o padrão; (d) com o cofre trancado, a exportação é recusada; (e) a fechadura do código do arquivo abre os dados com o código certo e recusa o errado; (f) nada novo em storage e nenhum `innerHTML` ou console novo.

**Status da parte 1: feita (PR 70, 19/12; aguardando merge).** Aceite do `produto`: critérios atendidos (523 testes, conferido em 360 e 320 px). A história E2-F3-H2 continua parcial e só conta no contador da E2 quando a parte 2 estiver pronta.

#### Critérios de entrada da parte 2 (vindos das revisões da parte 1, 19/12)

Exigências do `seguranca` (obrigatórias):
- [ ] Conferir o tamanho do arquivo **antes** do `JSON.parse`.
- [ ] Confirmar com a usuária antes de substituir a terapia existente.
- [ ] Código errado conta no freio (decisão 8); espera bloqueia antes de chegar ao cofre.
- [ ] Mensagens fixas, sem ecoar o conteúdo do arquivo.
- [ ] Não guardar o arquivo escolhido em lugar nenhum (nem storage, nem cache).
- [ ] Dica "se o código de recuperação vazou, apague as cópias antigas" no texto de sucesso/cópia (a troca de código em si é a E2-F7-H1).
Dívidas do `arquiteto` (4 a 6) e do `qa` da parte 1: o `dev` as lê no comentário do PR 70 e as resolve ou registra de novo ao abrir a parte 2.
Do `produto` (D64): o aviso da tela "Terapia protegida" logo após criar o PIN diz "Entre com o PIN para baixar uma cópia". Compatibilidade: a versão do arquivo é independente da do cofre (D62); o validador aceita a versão 1.

#### Parte 2 de 2: Restaurar a cópia da terapia

- [ ] Função única no cofre para restaurar (única porta, como a de apagar), com resultado fixo: `ok` ou motivo fixo (`formato`, `grande`, `codigo`, `espera`, `falha`). Recebe o texto do arquivo, o código e o PIN novo; confere o formato **inteiro** (campos exatos, versão, tipo, tamanhos, base64) antes de qualquer outra coisa; abre a cópia com o código; monta o envelope novo (fechadura do PIN nova + fechadura do código e dados da cópia); **só grava se o PIN novo e o código abrirem o envelope novo** (exigência 5); depois remove `terapia-quebrada` e zera os erros do freio. Se algo falhar, o que estava no aparelho continua igual.
- [ ] As telas seguem a ordem do passo 6 e usam os mesmos campos e regras de PIN e código da E2-F2-H1 e da H3 (código normalizado, PIN com as recusas já existentes, sem colar PIN em campo visível). Voltar em qualquer passo sem gravar nada.
- [ ] **Mensagens de erro fixas, sem ecoar o conteúdo do arquivo** (e sem nome de campo do arquivo): 
  - arquivo que não é cópia de terapia (inclusive a cópia comum `minha-rotina-...`): "Este arquivo não é uma cópia da terapia. Escolha um arquivo chamado minha-terapia-...json.";
  - arquivo corrompido, de outra versão ou mexido: "Não consegui ler esta cópia. Sua terapia continua como estava. Tente outra cópia.";
  - arquivo grande demais (acima de 2 MB): mesma ideia da cópia comum, com o texto fixo;
  - código errado ou fora do formato: "Esse código não confere. Confira o papel e tente de novo." (a mesma frase do "Esqueci o PIN"; código fora do formato não conta no freio, errado conta, decisão 8);
  - espera do freio: a mesma tela de "Muitas tentativas. Tente de novo em 0:30." já aprovada, com campo desligado;
  - falha ao gravar (sem espaço, armazenamento bloqueado): "Não consegui guardar a terapia. O que estava no aparelho continua como estava. Libere espaço e tente de novo."
- [ ] A cópia comum (D34) continua recusando o arquivo de terapia, e a restauração da terapia recusa a cópia comum; nenhuma das duas mostra o conteúdo do outro arquivo. `qa` confere.
- [ ] Cópia de **outro aparelho** (celular novo, navegador limpo): funciona do mesmo jeito, só com arquivo e código; cria o cofre se não existir nenhum.
- [ ] **Cofre quebrado** no aparelho: a restauração é a saída; só apaga `terapia-quebrada` após dar certo; se o código falhar, a cópia quebrada continua lá.
- [ ] Depois de restaurar com sucesso: terapia aberta com a faixa lida pelo leitor de tela "Terapia restaurada da cópia de DD/MM/AAAA. Seu PIN novo já vale. Vale o código de recuperação desta cópia." e o aviso da E2-F3-H1. O PIN antigo (se havia cofre) não abre mais.
- [ ] **Textos trocados (busca por texto no código, o `qa` confere):** (a) o aviso de limpar o navegador (explicação, convite, terapia aberta e "Terapia protegida" logo após criar o PIN) passa a dizer o caminho real: "Só uma cópia em arquivo ajuda: baixe uma na terapia aberta e, para devolvê-la, use Restaurar uma cópia com o código de recuperação."; a frase "vale a cópia em arquivo" é reescrita para a cópia existente; (b) o bloco "O código de recuperação" diz que o código serve para esquecer o PIN **e para abrir uma cópia em outro aparelho**; (c) em `fluxo-apagar.js`, `FRASE_COPIA` vira "Se você tiver uma cópia da terapia, guarde-a antes de apagar", com o botão "Restaurar uma cópia", e avisa que uma cópia antiga continua abrindo com o código antigo; os textos soltos de apagar entram em `TEXTOS_APAGAR` (dívida do `arquiteto`).
- [ ] **A frase "Por enquanto, não guarde nada de verdade aqui" sai dos 3 lugares** (`terapia-entrar.js`, `terapia.js` e `fluxo-apagar.js`) **só nesta parte 2, e só se E2-F3-H3, E2-F2-H3, E2-F3-H1 e a parte 1 estiverem mergeadas** (D57; `produto` confere no backlog). O `qa` confere por busca que a frase não existe mais, nem variações ("ainda não guarde", "de teste").
- [x] Depois do aceite, o `produto` registra a decisão em `docs/decisoes.md` (D57 cumprida): registrada como **D67** (D62 já era outra decisão). E2-F4 NÃO fica livre sem condição: depende da E2-F2-H6 (D67).
- [ ] **Tem teste automatizado do `qa`, com cofre real e sem DOM**: ida e volta completa (cria cofre com terapia escrita → exporta → apaga o aparelho → restaura com o código → abre com o PIN novo e lê **a mesma** terapia); restaura por cima de cofre existente (substitui, nunca mescla); por cima de cofre quebrado (apaga `terapia-quebrada` só no sucesso); código errado não grava nada e **conta no freio** (5º erro dá a espera de 30 s; com espera, nem chega ao cofre); arquivo de outra versão, com campo extra, com `pin` presente, corrompido, vazio, grande, não JSON, e a cópia comum: todos recusados e nada muda; PIN novo inválido recusado; PIN antigo não abre depois; cópia antiga abre com o código antigo depois de `trocarCodigo` (se a E2-F7-H1 existir; senão, teste fica anotado para ela); nenhuma saída de console, nada de PIN, código ou terapia em storage, `innerHTML` ausente.
- [ ] Todos os testes antigos continuam passando (D37); `dev` e `frontend` rodam antes de abrir ou atualizar o PR.

#### Aceite da parte 2 (PR 71, `produto`, 19/12) e condição técnica E2-F2-H6

Aceite recomendado (D67). O ciclo da cópia fecha: baixar (parte 1), apagar ou trocar de aparelho e restaurar (parte 2). O aviso "não guarde nada de verdade" saiu. Mas, por exigência do `seguranca`, **nenhum registro real entra antes da E2-F2-H6**.

**E2-F2-H6 "Guardar a terapia só se o cofre ainda é o mesmo"** (fluxo completo, 1 PR, ~2h, dev / forte; qa / médio; sem tela nova). Como usuária, quero que duas abas abertas ou um apagar e restaurar no meio nunca misturem nem percam o que escrevi. Critérios:
- [ ] Ao gravar, o cofre confere que o envelope guardado ainda é o do cofre que está aberto; se mudou (outra aba apagou, restaurou ou trocou o PIN), não grava e tranca, com a mensagem fixa já existente de "Não foi possível abrir agora. Tente de novo." (sem apagar nada).
- [ ] Ao abrir com o PIN, relê o envelope guardado depois da espera da conta e confere que ainda é o mesmo antes de entregar a chave.
- [ ] A mensagem `cofre-ja-existe` deixa de aparecer quando o que existe é só resto de apagamento (freio ou sobra); só aparece com cofre de verdade.
- [ ] Dívida baixa: `aposRestaurar` com estado diferente de trancada só tranca, e o fluxo ignora esse caso sem erro.
- [ ] Restaurar por cima de um cofre existente não deixa cópia do envelope substituído em lugar nenhum do armazenamento.
- [ ] As voltas do PBKDF2 sobem para o valor que o `seguranca` pediu (cerca de 4 vezes mais lento): o `arquiteto` mede no celular da usuária e leva a ela, em linguagem de negócio, quanto a entrada com o PIN vai demorar (decisão de negócio dela se passar de poucos segundos); cofres antigos continuam abrindo.
- [ ] Tem teste automatizado (D37): aba B com chave antiga não grava e o cofre novo continua legível; envelope trocado durante a espera; resto de apagamento sem `cofre-ja-existe`; cofre antigo abre com o número velho de voltas.
- Dívidas baixas do PR 71 que ficam como notas: o título da tela de falha da restauração é reaproveitado de outra tela (vai para a E2-F2-H4, que mexe nesses textos); `aposRestaurar`/`cofre-ja-existe` na E2-F2-H6; ciclo `cofre.js` ↔ `copia.js` e mover `restaurarCopia` para módulo próprio (D66, arquiteto decide quando limpar); `ehSegredoErrado` unificada (E2-F2-H4).

**Ajuste de escopo da E2-F2-H6 (19/12, sessão principal, D72 e D73)** e histórias novas:
- A E2-F2-H6 (estimativa 3h) fica com: identidade do cofre aberto, conferência em toda gravação e na abertura, `cofre-mudou` x `conflito-gravacao`, `cofre-resto`, `aposRestaurar` com `ok:false`, restaurar sem deixar cópia do envelope antigo, e os testes com duas abas. As voltas do PBKDF2 (critério 6) e o evento `storage` saem para as duas histórias abaixo.
- **E2-F2-H7 "Trancar a outra aba na hora quando o cofre mudar"** (fluxo completo, ~1h, dev / médio): `cofre.js` exporta `aoMudarPorFora(callback)`, que escuta o evento `storage` (só dispara em OUTRAS abas), reage quando `e.key === null` ou `e.key === CHAVE_TERAPIA`, confere a situação do cofre aberto e, se virou outro, tranca e avisa a tela para redesenhar. Mexe em `fluxo-entrar.js` e na tela; precisa de teste. **Pré-requisito explícito: entra antes de qualquer tela de registro de terapia** (E2-F4 em diante).
- **E2-F2-H8 "Medir e decidir as voltas do PBKDF2"** (fluxo completo, ~1h, arquiteto / forte; dev / médio): medir no celular dela o tempo de abrir com o PIN, criar e restaurar com 600.000, 1.200.000 e 2.000.000 voltas (página descartável no preview, removida antes do aceite). Se abrir com o PIN passar de poucos segundos, a decisão é da usuária (menos voltas = entra mais rápido, proteção menor contra quem copia os arquivos; ou manter e esperar). Incluir a pergunta do `arquiteto` ao `seguranca`: a fechadura do código de recuperação (120 bits) poderia usar menos voltas e cortar criar e restaurar quase pela metade?
  Critérios (exigência do `seguranca` no PR 72): **fazer antes de guardar terapia de verdade**; se baixar as voltas da fechadura do código, o código só pode vir de `gerarCodigo` (nunca digitado) e o piso do PIN fica separado em 300.000 (antes `fechaduraValida` usava `LIMITES.minimo` para as duas fechaduras; **feito na E2-F2-H8, D79**: piso por papel, `minimoPin` e `minimoCodigo`), com testes de recusa de PIN abaixo do piso (**cumprido: testes de recusa abaixo do piso e acima do teto para cada papel**).
  Critérios novos da E2-F2-H7 (achado (a) do `qa` no PR 72, 19/12): [ ] a tela da aba antiga não fica em "Você entrou" depois que outra aba trancou, apagou, restaurou ou trocou o PIN: ela redesenha sozinha para a tela de entrar, sem esperar o próximo clique; [ ] tem teste com duas abas (a aba antiga muda de tela sem clique).
- **Achado (b) do `qa` no PR 72, vira critério da E2-F4-H1 (e vale para H2 e H3, que também têm texto):** se a usuária tranca (botão ou tempo) com texto ainda não gravado e o cofre já mudou por fora (`cofre-mudou`), a tela NÃO pode dizer "A terapia continua aberta" nem "seu texto foi guardado". Critérios: [ ] mensagem própria e honesta para esse caso, definida pelo `design` antes da construção (ex.: "A terapia foi trancada em outra aba. O que você estava escrevendo agora não foi guardado."); [ ] o texto pendente não é jogado fora sem aviso (a tela mostra o que ficou de fora para ela copiar, ou pede para entrar de novo antes de perder); [ ] tem teste automatizado desse caminho (pendente + `cofre-mudou` + trancar). Pode ser tratado já na E2-F2-H7 se a mudança de tela dela mexer nesse ponto.
  Condições novas da E2-F4-H1 (revisão do `arquiteto` no PR 75, E2-F2-H7): [ ] se a terapia trancar POR FORA (recado `trancada-outra-aba`, evento `storage`) com texto pendente, a tela avisa que o que estava sendo escrito NÃO foi salvo (hoje `trancarPorFora()` não grava nada, de propósito: a chave antiga não vale mais); [ ] tem teste desse caminho. Dívida baixa (para `design`/`produto`): `aposTrocarNaoGravou` pode sobrescrever o recado `trancada-outra-aba` na corrida rara com "trocar o PIN".
- **Condição de entrada da E2-F4-H1 (D69, `seguranca` no PR 72; confirmada em 19/12 como presente aqui e na D69, coluna "Alternativas"):** definir qual dado vale quando houver `conflito-gravacao` por 'dados' (fusão, ou "o último vence com aviso"), e a tela deve conferir `estaAberto()` depois de `trocarPin` e `trocarCodigo` (a aba defasada tranca).

#### Cópias antigas (E2-F7-H1)

- [ ] A tela de exportar e a de restaurar dizem que **uma cópia antiga continua abrindo com o código com que foi feita**. A E2-F7-H1 ("Gerar um novo código") guarda no critério dela: avisar que cópias feitas antes continuam com o código velho, e **restaurar uma cópia antiga volta o código para o antigo**.

#### Roteiro de conferência no celular (D61)

A usuária faz no celular, só em aparelho real e com terapia de teste: (1) criar o PIN e o código e ver o aviso na tela "Terapia protegida" (sem botão de baixar: está trancada; entre com o PIN para baixar); (2) escrever algo de teste (quando existir registro; até lá, só o cofre vazio) e **baixar a cópia**; achar o arquivo em Downloads com o nome certo; (3) trancar, trocar o PIN pelo "Esqueci o PIN" e restaurar a cópia com o código: ver o PIN novo funcionando; (4) errar o código 5 vezes e ver a espera de 30 s; (5) **apagar a terapia** pela tela de apagar e restaurar a cópia; (6) escolher por engano a cópia comum (`minha-rotina-...`) e ver a mensagem fixa; (7) abrir o app em um navegador novo (ou aba anônima) e restaurar do arquivo; (8) conferir que "não guarde nada de verdade" não aparece em nenhuma tela (só depois da parte 2).

#### Para o `arquiteto`

- Onde fica o código (cofre ou módulo novo `copia.js`) e o formato do arquivo (campos e versão), mantendo `cofre.js` com a única porta de gravação. Reaproveitar `gravarEnvelope`/`envelopeValido` e a validação por campos exatos; o arquivo **não** passa por `envelopeValido` (não tem `pin`): precisa de validador próprio igualmente rígido.
- Como reaproveitar o fluxo de "criar PIN novo" do `redefinirPinComCodigo`, sem duplicar a função de embrulhar.
- Ordem de gravação: nunca apagar `terapia-quebrada` nem o envelope antes de o novo estar gravado e conferido por leitura; e o que fazer se o `removeItem` da quebrada falhar depois do sucesso (aceitar e seguir).
- Download no aparelho sem deixar cópia no cache do service worker (o arquivo é gerado na hora, não pedido pela rede).

#### Para o `seguranca`

- Aprovar o **formato sem a fechadura do PIN** e a **data do dia em texto aberto** no arquivo (a data não é segredo, mas fica visível a quem achar o arquivo: dizer se aceita).
- Freio: confirmar que contar o erro do código na restauração (mesma chave) é suficiente em celular novo, onde o freio nasce vazio (D56).
- Confirmar que restaurar por cima de terapia existente sem pedir o PIN atual é aceitável (equivale ao apagar sem PIN, D58) e que o arquivo restaurado não pode trazer `pin` nem campo extra.
- Arquivo nunca em texto aberto da terapia; mensagens fixas; nada em log; entrada do arquivo limitada a 2 MB e lida sem executar nada.

#### Para o `design`

Desenhar só desta história (colocar no artefato antes da construção, D23): (1) botão "Baixar cópia da terapia" e a faixa de sucesso na terapia aberta; (2) as três portas de "Restaurar uma cópia" (convite, tela do PIN/quebrado, apagar); (3) tela de escolher arquivo; (4) tela do código (com a mesma ajuda do "Esqueci o PIN"); (5) confirmação de substituição (foco em Cancelar); (6) PIN novo e "Repita o PIN novo"; (7) erros fixos e espera; (8) faixa de sucesso na terapia restaurada; tudo cabendo em 360 px sem rolagem horizontal.

#### Pontas soltas (registradas pelo `produto`)

- **Ciclo fechado:** com as duas partes, ela baixa a cópia e a devolve (ida e volta), em outro aparelho também, e tem a saída para cofre quebrado e para o apagar. Falta (história E2-F3-H4) o lembrete de fazer cópia: sem ele, o hábito depende dela; a ponta fica registrada e a D57 não depende dela.
- A cópia protege só o que já foi escrito até o dia dela; a tela de restauração diz a data para ela não restaurar uma cópia velha sem querer.
- Código perdido = cópia inútil (exigência: o papel é parte do uso, D16). O aviso na exportação lembra que o arquivo só abre com o código.
- Nuvem (E3-F4) usa o mesmo formato (só a fechadura do código); o `arquiteto` deve pensar nisso ao fixar o formato.

### Critérios de aceite: E2-F4-H1 "Registrar o humor do dia (1 a 5)" (detalhada pelo `produto`, 26/12)

Como usuária, quero registrar como me senti hoje, com uma nota de 1 a 5, para acompanhar meu humor e levar isso para a terapia.

**Fluxo completo** (dados de terapia, cofre, PIN). **1 PR**, cerca de 3h. É o PRIMEIRO REGISTRO REAL de terapia: lembrar à equipe que o conteúdo é sensível, nunca vai para console, log, URL, nome de arquivo ou texto aberto (só dentro do cofre, via `gravarDados`). Ordem: `arquiteto` (formato dos dados) e `design` (tela, no artefato D23) ANTES do `frontend`; depois revisões `arquiteto`, `seguranca`, `qa`.

**Pendente de respostas da usuária (4 perguntas, ver comentário do PR/conversa):** (1) escala e aparência; (2) mais de um registro por dia e editar; (3) apagar o do dia; (4) frase junto da nota. Os critérios abaixo valem para a RECOMENDAÇÃO; se ela escolher outra opção, o `produto` ajusta antes de começar.

Decidido pelo `produto` (pequeno e fácil de desfazer; sem custo):
- **Onde fica:** um cartão "Como você se sentiu hoje?" no topo da terapia aberta (a tela "Você entrou"), antes dos botões de cópia e de trocar PIN. Nada aparece na tela do Dia nem fora do cofre (D44: só a data da sessão fica aberta).
- **Um registro por dia, por data.** O dia é a data do relógio do aparelho (`hoje()` de `app/js/dados/datas.js`), como no resto do app (decisão da PO de 16/12: segue o relógio do aparelho; fuso e idioma por pessoa ficam para a pergunta 6, E3-F0-H1). O dia vira à meia-noite local. Se a tela ficou aberta de um dia para o outro, o registro vai para o dia que está escrito na tela (a data por extenso aparece no cartão); ao reabrir, mostra o dia novo. Relógio do aparelho errado = dia errado: risco aceito (só registrado aqui, sem aviso na tela).
- **Escolher e guardar são dois passos:** tocar na nota só marca; o botão "Guardar" grava. (Dá para corrigir antes de guardar e existe de verdade um "pendente" para as regras de trancar, D43.) O `design` pode propor 1 toque se achar melhor, mas aí o pendente só existe durante a gravação e os testes de pendente continuam valendo.
- **Gravar:** `lerDados()` (objeto atual) e `gravarDados()` com o objeto inteiro, trocando só o dia escolhido; nunca sobrescrever os outros dias. Cofre novo tem `dados = {}`: tratar objeto vazio como "sem registros".
- **`conflito-gravacao` (D69, "fusão por dia"):** relê com `lerDados()`, troca só o dia do humor na versão nova e grava de novo, UMA vez. Os outros dias que a outra aba gravou ficam. Se a outra aba tinha outro humor para o MESMO dia, vale o escolhido agora e a tela avisa "Em outra aba este dia estava como X; ficou o que você escolheu agora." Se falhar de novo, a escolha continua na tela, nada se perde, e a mensagem diz "não foi guardado, tente de novo".
- **`cofre-mudou` / `cofre-trancado`:** a terapia tranca, a escolha pendente NÃO é guardada e a tela de entrar mostra recado honesto "O humor que você marcou não foi guardado" (texto do `design`; é o achado (b) do `qa` e a condição do `arquiteto` sobre `trancada-outra-aba`). Nunca diz "foi guardado" nem "a terapia continua aberta".
- **Trancar com pendente (botão, esconder o app ou tempo):** se o cofre ainda é o mesmo, grava a escolha antes de trancar (D43, "salvar antes de trancar") e o recado diz que guardou; se a gravação falhar, o recado diz que NÃO guardou. Sem pendente, tranca direto.
- **`obterPendente` síncrono** (condição do `arquiteto`): lê de uma variável em memória (`{ dia, humor }` ou `null`), nunca de `await`, porque a tela é esvaziada logo depois de `afastar()`. Zera ao guardar com sucesso e ao trancar.
- **Depois de salvar:** o cartão mostra, sem sair da terapia, "Humor de hoje: 4 (Bem)" com a data por extenso e uma confirmação curta "Guardado só neste aparelho". Mostra o botão para trocar (se a pergunta 2 for A ou B-com-troca). Não mostra lista de dias (isso é a E2-F4-H4) nem gráfico (E2-F6-H1).
- **Formato dos dados:** o `arquiteto` define (sugestão: `{ versao: 1, dias: { "AAAA-MM-DD": { humor: 1..5 } } }`, preparado para a H2 e a H3 acrescentarem perguntas e texto no mesmo dia, e para a E3-F4-H1 migrar para um registro por dia). Sem migração agora: cofre sem esse campo = sem registros. Sem datas fora do cofre.
- **Cópia (E2-F3-H2):** `montarCopiaDaTerapia` já leva `env.dados` inteiro, então o humor entra na cópia sem mudar o arquivo; `VERSAO_COPIA` NÃO sobe (D62: só sobe se o formato do arquivo mudar). O `arquiteto` confirma. Cópia antiga (`dados = {}`) continua restaurando.
- **Limite de tamanho:** um humor é minúsculo; o aviso de 1,4 MB é das H2 e H3 (linha das condições de texto livre).

**Critérios de aceite (checklist, testável):**
- [ ] No cartão da terapia aberta aparecem as 5 opções da escala escolhida pela usuária (nota 1 a 5, cada uma com palavra visível; nunca só cor nem só imagem), e a data de hoje por extenso.
- [ ] Marcar uma nota e tocar em "Guardar" grava o humor do dia dentro do cofre cifrado (via `gravarDados`); depois de trancar, entrar com o PIN e abrir a terapia, o humor do dia continua marcado.
- [ ] Nada do humor aparece em texto aberto no armazenamento do navegador (teste varre todo o `localStorage` e as demais chaves e não acha a nota nem a data do registro) nem em console.
- [ ] Um registro por dia: guardar de novo no mesmo dia troca o anterior, sem criar um segundo (conforme a resposta da pergunta 2).
- [ ] Guardar o humor de hoje não apaga nem muda registros de outros dias já gravados (teste com 2 dias).
- [ ] `conflito-gravacao`: se outra aba gravou outro dia no meio, os dois dias ficam; se gravou o mesmo dia, vale o escolhido agora e a tela avisa; teste com duas abas.
- [ ] `cofre-mudou`: se o cofre mudou por fora (outra aba apagou, restaurou ou trocou o PIN) ao guardar, a aba tranca, nada é gravado no cofre novo, e o recado diz que o humor NÃO foi guardado; teste automatizado. O cofre novo continua legível.
- [ ] Trancar com escolha pendente: pelo botão, ao esconder o app e por tempo, grava antes se der e diz que guardou; se não der, diz que NÃO guardou. Teste dos três caminhos e da falha na gravação, com pendente de verdade (condição do `seguranca`/`arquiteto`).
- [ ] Terapia trancada POR FORA (recado `trancada-outra-aba`) com escolha pendente: a tela avisa que o que estava marcado não foi guardado; teste desse caminho.
- [ ] A tela confere `estaAberto()` depois de qualquer troca de PIN ou código e, se a aba está defasada, tranca (condição D69).
- [ ] Depois de guardar, a tela mostra o humor do dia e "Guardado só neste aparelho", sem sair da terapia; trocar (se permitido) funciona sem recarregar.
- [ ] A cópia da terapia baixada depois de guardar o humor, restaurada em um aparelho limpo com o código e um PIN novo, abre com o humor do dia; cópia antiga sem humor ainda restaura; teste automatizado do ciclo (guardar, copiar, apagar, restaurar, ler).
- [ ] O texto da tela não promete mais do que o app faz (continua dizendo que o dado fica só neste aparelho e que limpar o navegador apaga sem a cópia, D57 e E2-F3-H1).
- [ ] Todas as exigências 1 a 12 do `seguranca` (D47) que cabem estão cumpridas; revisões do `arquiteto`, `seguranca` e `qa` publicadas no PR.
- [ ] **Tem teste automatizado** (D37) e a suíte inteira passa; `dev` e `frontend` rodam os testes antes de abrir o PR.
- [ ] Roteiro no celular dela (D61, `docs/roteiro-celular.md`), em duas partes (ajuste do aceite, 30/12: o humor só se testa depois de publicado):
  - [ ] **Parte A, antes do merge** (D90, condição 4): a usuária confirma que fez, com todas as linhas "ok". Um "não" em PIN, cópia ou restauração segura o merge.
  - [ ] **Parte B, depois de publicado** (marcar, guardar, trocar, tirar, trancar, copiar e restaurar com o humor): até ela dar ok na parte B, usar só humor de teste; um "não" vira correção em PR novo. Não segura o merge, mas segura o uso com dado real e o início da E2-F5-H1.

**Dívidas do aceite da E2-F4-H1 (30/12; baixas, não seguram o merge; pagar junto da E2-F4-H2, que mexe no mesmo cartão):**
- [ ] As carinhas continuam ligadas durante o "Trancar agora" (`seguranca`). Dono: `frontend`.
- [ ] Recados contraditórios quando uma gravação falha e a seguinte dá certo (`seguranca`). Dono: `frontend`, texto com o `design`.
- [ ] "Tirar o humor de hoje" apaga sem avisar um valor novo gravado por outra aba (`seguranca`). Dono: `dev`.
- [ ] Com a tela aberta depois da meia-noite, o cartão ainda diz "hoje" para o dia anterior; a data por extenso está certa (ressalva do `qa`). Dono: `design` e `frontend`.

**Fora desta história:** perguntas fixas (H2), texto livre (H3), ver dias anteriores e editar dias passados (H4), resumo da semana (F6), lembrete diário de registrar (ideia nova, não decidida).

**Condições de entrada ainda abertas:** roteiro D61 no celular dela (condição 2 acima); `design` define o texto do recado `trancada-outra-aba` e da mensagem "não foi guardado" (achado (b)); `design` define a tela e a sessão principal a coloca no artefato Design (D23) ANTES do `frontend`; `arquiteto` define o formato dos dados e confirma que a versão da cópia não sobe.

## E3 Entrar com Google e guardar na nuvem (histórias listadas em 17/12; sem critérios de aceite ainda)

Toda a E3 é **fluxo completo**: mexe em login, dados, segredos, regras de acesso e terapia. Nada de código antes do portão E3-F0-H1. Todas com teste automatizado do `qa` quando houver código (D37); o que não dá para testar sozinho (regras do Firebase, login de verdade) ganha roteiro manual no PR.

Regras que valem para a etapa inteira (vêm de D10, D18, `docs/terapia-seguranca.md` seção 5 e do parecer do `seguranca`):
- A nuvem só recebe dados **cifrados** e a **fechadura do código de recuperação**. Nunca texto aberto, PIN, hash do PIN nem chave dos dados solta (D46). Aparelho novo entra com Google e código, depois cria PIN novo.
- Dados de terapia são sensíveis: toda história da F4 lembra a equipe disso.
- A usuária cria a conta e o projeto no navegador e faz o login sozinha; nenhum agente pede ou guarda credencial, token ou chave de administrador (CLAUDE.md). A configuração pública do app Firebase (que não é segredo) é a única coisa que entra no código, e só depois do ok do `seguranca`.
- O `seguranca` revê a CSP no início (hoje `script-src 'self'`, `connect-src 'self'`) e avalia Trusted Types; as regras do Firebase só conferem o dono (`uid`) e o tamanho, não o conteúdo cifrado.
- Quem tomar a conta Google pode apagar ou reverter dados na nuvem (o GCM detecta adulteração, mas não reversão nem exclusão): tratado na E3-F4-H4.
- O que decidir sobre recuperação por conta Google fica no portão e na E3-F5-H2.
- Rotinas (E4) ainda não existem na E3: a E4-F1-H9 leva as rotinas para a nuvem depois.

Modelo "barato": leve onde der; `arquiteto` e `seguranca` em forte nos portões e na terapia.

| Código | Nome | PR | Agente / modelo | Status | Precisa de | Fluxo | Custo | Horas |
|---|---|---|---|---|---|---|---|---|
| E3-F0 | Preparar o caminho da nuvem | | | | | | | |
| E3-F0-H1 | Validar a nuvem com arquiteto e seguranca (portão, sem código): Firebase ou alternativa, regras de acesso, CSP e Trusted Types, o que fica na nuvem (só cifrado), metadados visíveis, cota gratuita, recuperação por conta Google, idioma e fuso (D32) | sem código, vira decisão em `docs/` | arquiteto e seguranca / forte | a fazer (PRIMEIRA da E3) | E2 aceita (cofre, PIN e cópia no ar) | completo (login, dados, segredos, terapia) | alto | 3h |
| E3-F0-H2 | Criar a conta e o projeto do Firebase no navegador, seguindo um guia passo a passo (ela faz o login e as telas; ninguém pede credencial) | 1 PR só de guia, sem código | produto e dev / médio (escrevem o guia); a usuária faz | a fazer | E3-F0-H1 | completo (login e segredos; PR só de definição) | baixo | 1h30 |
| E3-F0-H3 | Desenhar o formato dos dados na nuvem e a regra de conflito (um registro por item, ids, versão 2 e migração, relógio) | sem código, vira decisão | arquiteto / forte | a fazer | E3-F0-H1 e respostas da PO | completo (dados) | alto | 2h |
| E3-F1 | Entrar com Google | | | | | | | |
| E3-F1-H1 | Deixar a página falar com o Firebase (abrir a CSP só no necessário, pôr o código do Firebase no app, sem tela) | 1 PR | dev / forte; `seguranca` revisa a CSP | a fazer | E3-F0-H2 | completo (CSP e segredos) | alto | 2h30 |
| E3-F1-H2 | Entrar com a conta Google (tela de entrada; ela faz o login no navegador) | 1 PR | design / médio, frontend e dev / forte | a fazer | E3-F1-H1 | completo (login) | alto | 2h30 |
| E3-F1-H3 | Sair da conta e continuar usando o app no aparelho | 1 PR | frontend / médio | a fazer | E3-F1-H2 | completo (login) | médio | 1h30 |
| E3-F1-H4 | Ver quem está conectada e se os dados estão só neste aparelho ou também na nuvem | 1 PR | design / leve, frontend / médio | a fazer | E3-F1-H2 | completo (login) | médio | 1h30 |
| E3-F2 | Regras de acesso e ligação com o banco | | | | | | | |
| E3-F2-H1 | Escrever e publicar as regras de acesso (cada pessoa só lê e escreve o que é dela; limite de tamanho; nunca "modo de teste") | 1 PR | backend / forte; `seguranca` revisa | a fazer | E3-F0-H3, E3-F1-H2 | completo (regras) | alto | 2h30 |
| E3-F2-H2 | Ligar o app à nuvem por trás do repositório, sem enviar nada ainda (a troca de um arquivo só, D10) | 1 PR | backend e dev / forte | a fazer | E3-F2-H1 | completo (dados) | alto | 2h30 |
| E3-F2-H3 | Orientar a ligar a verificação em duas etapas da conta Google (aviso e guia, requisito de segurança) | 1 PR | frontend / leve | a fazer | E3-F1-H2 | completo (login) | baixo | 1h30 |
| E3-F3 | Tarefas e áreas na nuvem (sem terapia) | | | | | | | |
| E3-F3-H1 | Enviar tarefas e áreas deste aparelho para a nuvem pela primeira vez (com confirmação e cópia de segurança antes) | 1 PR | dev / forte | a fazer | E3-F2-H2 | completo (dados) | alto | 2h30 |
| E3-F3-H2 | Baixar tudo num aparelho novo ao entrar | 1 PR | dev / médio, frontend / médio | a fazer | E3-F3-H1 | completo (dados) | médio | 2h |
| E3-F3-H3 | Manter os dois lados em dia (ao abrir e ao salvar) | 1 PR | dev / forte | a fazer | E3-F3-H2 | completo (dados) | alto | 2h30 |
| E3-F3-H4 | Resolver quando dois aparelhos mudam a mesma coisa (regra depende da resposta da PO) | 1 PR | dev / forte | a fazer | E3-F3-H3, E3-F0-H3 | completo (dados) | alto | 2h30 |
| E3-F3-H5 | Mostrar quando foi a última sincronização e avisar de erro ou falta de internet | 1 PR | design / leve, frontend / médio | a fazer | E3-F3-H3 | completo (dados) | médio | 1h30 |
| E3-F3-H6 | Parar de sincronizar e apagar meus dados da nuvem (fecha o ciclo) | 1 PR | dev e frontend / médio | a fazer | E3-F3-H3 | completo (dados) | médio | 2h |
| E3-F3-H7 | Restaurar uma cópia sem duplicar nem ressuscitar o que apaguei, com a nuvem ligada | 1 PR | dev / forte | a fazer | E3-F3-H3 | completo (dados) | alto | 1h45 |
| E3-F4 | Terapia cifrada na nuvem (dados sensíveis; só depois da F3 e se a PO escolher) | | | | | | | |
| E3-F4-H1 | Guardar a terapia em um registro cifrado por dia (versão 2, com migração; ainda só no aparelho) | 1 PR | arquiteto e dev / forte; `seguranca` e `qa` revisam | a fazer | E3-F0-H3, E2-F4-H1 | completo (terapia) | alto | 3h |
| E3-F4-H2 | Escolher enviar a terapia cifrada para a nuvem (desligado por padrão; só a fechadura do código sobe, nunca o PIN) | 1 PR | dev e frontend / forte | a fazer | E3-F4-H1, E3-F3-H3 | completo (terapia) | alto | 3h |
| E3-F4-H3 | Entrar em celular novo com Google e código de recuperação e criar PIN novo | 1 PR | dev e frontend / forte | a fazer | E3-F4-H2 | completo (terapia) | alto | 3h |
| E3-F4-H4 | Avisar se alguém voltar ou apagar dados da nuvem (contador de versão dentro do cifrado) | 1 PR | dev / forte; `seguranca` desenha | a fazer | E3-F4-H2 | completo (terapia) | alto | 3h |
| E3-F4-H5 | Apagar a terapia da nuvem e continuar com ela só no aparelho | 1 PR | dev / médio | a fazer | E3-F4-H2 | completo (terapia) | médio | 1h45 |
| E3-F4-H6 | Trocar o código de recuperação com a nuvem ligada (recifra a nuvem; fecha o ciclo da E2-F7-H1) | 1 PR | dev / forte | a fazer | E2-F7-H1, E3-F4-H2 | completo (terapia) | alto | 2h30 |
| E3-F5 | Fechar a E3 | | | | | | | |
| E3-F5-H1 | Ligar o Trusted Types e conferir a CSP final com a nuvem no ar | 1 PR | dev / forte; `seguranca` revisa | a fazer | E3-F4-H2 | completo (segurança) | alto | 2h30 |
| E3-F5-H2 | Reavaliar a recuperação pela conta Google (decisão, sem código) | sem código | arquiteto e seguranca / forte | a fazer | E3-F4-H3 | completo (terapia) | médio | 1h30 |
| E3-F5-H3 | Conferir a cota gratuita do Firebase e avisar antes de passar do limite | 1 PR | dev / leve; a PO confere o painel no navegador | a fazer | E3-F3-H3 | completo (nuvem, custo) | baixo | 1h30 |
| E3-F5-H4 | Testar ponta a ponta com dois aparelhos (roteiro e testes automáticos do que der) | 1 PR | qa / médio | a fazer | E3-F4-H6, E3-F5-H1 | completo | médio | 2h |

Tamanho: 27 histórias, 1 PR cada (duas delas só de definição), cerca de 59h (faixa 52 a 68h). A F3 vale sozinha (tarefas em dois aparelhos); a F4 só entra se a PO responder "sim" na pergunta 1 abaixo. Sem a F4 (e sem E3-F5-H2, que só faz sentido com ela), a E3 fica em cerca de 42h.

Ciclo fechado (conferência do `produto`): entrar, sair, subir, baixar em aparelho novo, manter em dia, conflito, parar de sincronizar e apagar a nuvem, restaurar cópia e, para a terapia, entrar em celular novo com código, perceber reversão e trocar o código estão todos cobertos. Ponta solta aceita: sem recuperação por conta Google (decisão da F5-H2).

Perguntas de negócio da E3 (para a PO; nada decidido): ver "Decisões da PO" no fim deste arquivo.

## E4 Rotinas e repetição (rotinas detalhadas; o resto, detalhar depois)

Ordem das etapas (PO, 16/12): E1, E2, E3 e depois E4, com as rotinas e a repetição ao final. As rotinas saíram da E1 (correção de 16/12): a PO já tinha dito que a rotina podia ficar para depois. Tudo o que já foi decidido sobre COMO a rotina funciona (D40) continua valendo.

### E4-F1 Cadastrar rotinas que se repetem (D40, substitui a D12)

Rotina = algo recorrente (tomar remédio, academia seg/qua/sex, visita), que aparece na tela Dia como tarefa, com "Fui" por dia e "Pular hoje". Repetições nesta funcionalidade: "Uma vez", "Todo dia" e "Dias da semana". Ficam para outra funcionalidade da E4 (ainda não detalhada): "a cada N dias", várias vezes ao dia, pular um dia que ainda não chegou, lista "o que levar", tarefas que se repetem.

Mapa dos códigos antigos (E1, descartados) para os novos: E1-F5-H4 = E4-F1-H1; E1-F5-H1 = E4-F1-H2; E1-F5-H5 = E4-F1-H3; E1-F1-H2 = E4-F1-H4; E1-F5-H6 = E4-F1-H5; E1-F1-H10 = E4-F1-H6; E1-F5-H2 = E4-F1-H7; E1-F5-H3 = E4-F1-H8. A ordem dos códigos já é a ordem de construção.

| Código | Nome | PR | Agente / modelo | Status | Precisa de | Fluxo | Custo |
|---|---|---|---|---|---|---|---|
| E4-F1-H1 | Guardar rotinas que se repetem (só dados, sem tela) | 1 PR | arquiteto / forte (modelo e versão da cópia), depois dev / médio; `seguranca` revisa | a fazer | E1-F2-H4, E1-F2-H5, E1-F2-H6, E1-F0-H5 | completo (dados e cópia) | alto |
| E4-F1-H2 | Criar rotina que se repete | 1 PR | design / médio (aba Nova), depois frontend / médio | a fazer | E4-F1-H1 | completo | médio |
| E4-F1-H3 | Ver a lista das minhas rotinas | 1 PR | design / médio (tela nova), depois frontend / médio | a fazer | E4-F1-H2 | completo (lê dados do aparelho; abre editar e apagar) | médio |
| E4-F1-H4 | Ver as rotinas de hoje e marcar "Fui" | 1 PR | design / médio (cartão de rotina no quadro Dia), depois frontend / médio | a fazer | E4-F1-H2 | completo (grava marcas) | médio |
| E4-F1-H5 | Pular a rotina de hoje (cancelar só o dia) | 1 PR | frontend / médio | a fazer | E4-F1-H4 | completo (grava marcas) | médio |
| E4-F1-H6 | Ver em Atrasadas as rotinas esquecidas | 1 PR | frontend / médio | a fazer | E4-F1-H4, E4-F1-H5 | completo (lê e grava marcas) | médio |
| E4-F1-H7 | Editar rotina | 1 PR | frontend / médio | a fazer | E4-F1-H3, E4-F1-H4 | completo | médio |
| E4-F1-H8 | Apagar rotina | 1 PR | frontend / leve | a fazer | E4-F1-H3 | completo | baixo |
| E4-F1-H9 | Levar as rotinas e as marcas para a nuvem (entra com a E3 já pronta; sem critérios ainda) | 1 PR | dev / forte; `seguranca` revisa | a fazer | E4-F1-H1, E3-F3-H3 | completo (dados e nuvem) | alto |

Tamanho: 9 histórias (8 detalhadas mais a H9 da nuvem, listada em 17/12), 1 PR cada, cerca de 17h (dados 2 a 3h, criar 2h, lista 1h30 a 2h, ver e Fui 2h, pular 1h30, atrasadas 1h30 a 2h, editar 2h, apagar 1h, nuvem 2h). Todas fluxo completo. Esta é só a primeira funcionalidade da E4; repetição de tarefas e repetições avançadas ainda serão detalhadas e estimadas.

História H1 (nome: "Guardar rotinas que se repetem"): Como usuária, quero que o app saiba guardar uma rotina que se repete e o que marquei em cada dia, para a rotina voltar sozinha sem perder meu histórico.
- [ ] Rotina guarda: título, área, observação opcional, repetição (uma vez, todo dia ou dias da semana escolhidos), data de início e fim opcional (fim nunca antes do início); marcas por dia ("Fui" ou "Pulou") guardadas separadas da rotina.
- [ ] Função única, testável, diz se a rotina ocorre num dia (repetição, início, fim) e quais são as ocorrências pendentes dos últimos 3 dias.
- [ ] Datas dentro do limite D25; título e observação com os limites de sempre; início não anterior a hoje ao criar.
- [ ] A cópia (exportar e restaurar, D33 e D34) leva e devolve rotinas e marcas, campo a campo, ignorando campos desconhecidos (`__proto__` etc.); o `arquiteto` decide se a versão da cópia sobe (migração de cópias antigas, que só trazem `rotinas: []`, deve funcionar).
- [ ] Marcas de rotina apagada, ou de dia fora da repetição, são recusadas ou ignoradas na restauração; nada vai à internet; nenhum dado de terapia.
- [ ] Tem teste automatizado (ocorrência por dia da semana, início, fim, virada de dia, ida e volta da cópia, cópia antiga, arquivo hostil).
- [ ] Atualizar `limparRotina` em `validar-copia.js` e o teste de ida e volta da cópia.
- Sem tela nova; fluxo completo e custo alto (decisão de modelo). Se estourar, o `arquiteto` divide em "modelo e regra de ocorrência" e "cópia" (parte 1 de 2 e 2 de 2) e avisa a PO.
- Quando a remoção de áreas (E1-F3-H2, já feita na E1) existir, as opções "manter" e "apagar" valem também para as rotinas da área (D39 e D24): como as rotinas só chegam na E4, esta história ou a de apagar rotina deve acrescentar isso à tela de remover área.

História H2 (nome: "Criar rotina que se repete"): Como usuária, quero criar uma rotina que se repete, para vê-la na tela do dia nos dias certos.
- [ ] Na aba Nova, a escolha "Tarefa" ou "Rotina" (mesma aba das tarefas).
- [ ] Campos da rotina: título (obrigatório), área, observação opcional, repetição ("Uma vez", "Todo dia" ou "Dias da semana", com os dias escolhidos: ao menos um), data de início (padrão hoje; não pode ser antes de hoje) e data de fim opcional (não antes do início).
- [ ] Não salva sem título, sem dia da semana escolhido (quando for dias da semana) ou com fim antes do início; aviso em texto simples.
- [ ] Ao salvar, mostra "Rotina salva" e um resumo em palavras ("Todo dia, a partir de 17 de dezembro" ou "Seg, qua e sex, até 31 de janeiro"); permanece após recarregar.
- [ ] Trocar entre Tarefa e Rotina não perde nem mistura o que foi digitado; toque duplo em Salvar cria uma só.
- [ ] Tem teste automatizado.
- `design` primeiro: a aba Nova com a escolha de repetição entra no artefato antes de construir (atualizar também `docs/design.md`, seção "Criar rotina", que ainda diz "não repete").

História H3 (nome: "Ver a lista das minhas rotinas"): Como usuária, quero ver todas as minhas rotinas, mesmo as que não ocorrem hoje, para achar, corrigir ou apagar qualquer uma.
- [ ] Botão-linha na tela Dia ("Minhas rotinas") abre a lista; cada cartão mostra título, área e o resumo da repetição ("Seg, qua e sex"), e se já terminou ("Terminou em 31 de janeiro").
- [ ] Sem rotinas: "Nenhuma rotina ainda." com atalho para criar.
- [ ] Tocar no cartão abre a folha de editar/apagar (histórias H7 e H8); até elas existirem, só leitura.
- [ ] Funciona no celular, sem rolagem lateral; rotina com dados quebrados no aparelho não derruba a tela.
- [ ] Tem teste automatizado.
- Fecha a ponta solta: sem esta lista, rotina de seg/qua/sex não poderia ser editada nem apagada na terça.

História H4 (nome: "Ver as rotinas de hoje e marcar Fui"): Como usuária, quero ver na tela Dia as rotinas que ocorrem hoje, como as tarefas, e tocar em "Fui", para registrar que cumpri.
- [ ] As rotinas que ocorrem hoje (pela repetição, início e fim) aparecem no bloco Hoje, com a marca de rotina (ícone e texto "Rotina", sem depender só de cor), título, área e o botão "Fui". Rotina que não ocorre hoje não aparece.
- [ ] Rotinas NÃO aparecem em Amanhã nem em Próximas (D40).
- [ ] Tocar em "Fui" grava a marca do dia: o cartão fica com selo "Fui" e um "Desfazer"; permanece após recarregar. Marcar hoje não afeta amanhã.
- [ ] Rotina com "Fui" continua em Hoje (não vai para "Feitas hoje" nem para o histórico de tarefas).
- [ ] Rotina diária mostra uma só vez por dia; rotina de dias da semana só nos dias escolhidos.
- [ ] Virada do dia: amanhã a rotina volta sem marca.
- [ ] Funciona no celular, sem rolagem lateral; alvo de toque de 48px.
- [ ] Contador do dia (E1-F4-H1, que na E1 conta só tarefas): passa a contar as rotinas. A rotina de hoje com "Fui" conta em X e em Y; a pendente de hoje conta em Y; a pulada não conta em nenhum; atrasadas ficam fora (D31). A mensagem "Tudo feito por hoje." (E1-F1-H9) não aparece com rotina pendente.
- [ ] Tem teste automatizado (inclui virada de dia, dia da semana, início e fim, e o contador com rotinas).
- Fluxo completo (grava dados). Custo médio. "Pular hoje" é a E4-F1-H5 e "Atrasadas" é a E4-F1-H6.

História H5 (nome: "Pular a rotina de hoje"): Como usuária, quero cancelar a rotina só de hoje, sem cancelar a rotina inteira, para o dia em que ela não vai acontecer.
- [ ] Cada cartão de rotina em Hoje tem "Pular hoje", pelo menos 48px.
- [ ] Ao pular, o cartão sai da lista, aparece "Desfazer" por alguns segundos e a marca "Pulou" daquele dia é gravada; a rotina em si não muda e amanhã volta normalmente.
- [ ] Desfazer devolve o cartão; pular uma rotina que já tem "Fui" não é permitido (primeiro desfaz o "Fui").
- [ ] Rotina pulada não vira atrasada e não conta como pendente.
- [ ] Permanece após recarregar; tem teste automatizado.
- Pular em Atrasadas é da E4-F1-H6. Pular um dia futuro: ideia nova, não decidida (E4, outra funcionalidade).

História H6 (nome: "Ver em Atrasadas as rotinas esquecidas"): Como usuária, quero que a rotina de um dia que passou sem eu marcar apareça em Atrasadas, para não esquecer de vez.
- [ ] Ocorrência dos últimos 3 dias (ontem, anteontem e 3 dias atrás) sem "Fui" e sem "Pulou" aparece no bloco Atrasadas, junto das tarefas, com a marca de rotina e a data ("Atrasada, ontem" ou "Atrasada, 12 de dezembro", regra E1-F0-H4), da mais antiga para a mais nova.
- [ ] Ocorrências de mais de 3 dias atrás não aparecem (somem em silêncio; limite é uma constante fácil de mudar).
- [ ] Rotina diária esquecida por 3 dias mostra 3 cartões, um por dia.
- [ ] Cada cartão atrasado tem "Fui" (marca aquele dia) e "Pular" (cancela aquele dia), ambos com Desfazer.
- [ ] Nenhum atraso antes do dia de início da rotina nem de antes de ela existir; editar a rotina não gera atrasadas do passado (D40).
- [ ] Bloco Atrasadas some quando não há nenhuma (tarefa ou rotina).
- [ ] Tem teste automatizado (limite de 3 dias, dia sem repetição não conta, início).
- Fluxo completo. Custo médio.

História H7 (nome: "Editar rotina"): Como usuária, quero corrigir uma rotina, para ajustar título, dias ou período.
- [ ] Dá para mudar título, área, observação, repetição, início e fim, com as mesmas regras do criar (início mantido se não for mexido, mesmo que já tenha passado).
- [ ] A mudança vale de hoje em diante; marcas já gravadas ("Fui" e "Pulou") ficam como estão, e a edição não cria atrasadas do passado (D40).
- [ ] Pôr uma data de fim faz a rotina parar de repetir sem perder o passado.
- [ ] Permanece após recarregar; tem teste automatizado.

História H8 (nome: "Apagar rotina"): Como usuária, quero apagar uma rotina, para tirar o que não vale mais.
- [ ] Apagar pede confirmação e avisa: "a rotina e tudo o que você marcou nela serão apagados. Para só parar de repetir, ponha uma data de fim."
- [ ] A rotina e suas marcas somem de Hoje, Atrasadas e da lista, e não voltam ao recarregar.
- [ ] A cópia exportada depois não traz a rotina nem as marcas.
- [ ] Tem teste automatizado.

### E4-F2 Repetir tarefas e repetições avançadas (histórias listadas em 17/12; critérios só quando a E4-F1 estiver perto de acabar)

Tarefas que se repetem, "a cada N dias", várias vezes ao dia (ex.: remédio de 8 em 8 horas), pular um dia que ainda não chegou e lista "o que levar / perguntar". Todas **fluxo completo** (gravam dados e a cópia). Se a lista "o que levar / perguntar" for ligada à terapia, ela entra no cofre (dados sensíveis, D43 a D47). Ordem = ordem de construção.

| Código | Nome | PR | Agente / modelo | Status | Precisa de | Fluxo | Custo | Horas |
|---|---|---|---|---|---|---|---|---|
| E4-F2-H1 | Guardar rotinas "a cada N dias" (regra de ocorrência e cópia) | 1 PR | arquiteto / forte, dev / médio | a fazer | E4-F1-H8 | completo (dados e cópia) | alto | 2h30 |
| E4-F2-H2 | Criar rotina "a cada N dias" | 1 PR | design / leve, frontend / médio | a fazer | E4-F2-H1 | completo | médio | 2h |
| E4-F2-H3 | Ver na tela do Dia a rotina "a cada N dias" no dia certo (inclui Atrasadas e editar) | 1 PR | frontend / médio | a fazer | E4-F2-H2 | completo | médio | 2h |
| E4-F2-H4 | Guardar rotinas com vários horários no dia (marca por horário) | 1 PR | arquiteto / forte, dev / médio | a fazer | E4-F1-H8 | completo (dados e cópia) | alto | 3h |
| E4-F2-H5 | Criar rotina com vários horários (ex.: remédio de 8 em 8 horas) | 1 PR | design / médio, frontend / médio | a fazer | E4-F2-H4 | completo | médio | 2h |
| E4-F2-H6 | Marcar "Fui" em cada horário do dia | 1 PR | frontend / médio | a fazer | E4-F2-H5 | completo | médio | 2h30 |
| E4-F2-H7 | Pular um dia que ainda não chegou | 1 PR | frontend / médio | a fazer | E4-F1-H5 | completo | médio | 2h |
| E4-F2-H8 | Repetir uma tarefa depois de feita (depende da resposta da PO: tarefa que se repete é diferente de rotina?) | 1 PR | dev / médio, frontend / médio | a fazer (bloqueada pela pergunta) | E4-F1-H8 | completo | médio | 2h30 |
| E4-F2-H9 | Guardar a lista "o que levar / perguntar" (onde fica depende da resposta da PO) | 1 PR | arquiteto / forte, dev / médio; `seguranca` se tocar terapia | a fazer (bloqueada pela pergunta) | E2-F5-H1 | completo | alto | 2h |
| E4-F2-H10 | Ver a lista "o que levar" no dia do compromisso | 1 PR | design / leve, frontend / médio | a fazer | E4-F2-H9 | completo | médio | 2h |

Tamanho: 10 histórias, cerca de 22h30. E4 inteira: 19 histórias, cerca de 40h (faixa 36 a 46h).

## Decisões da PO (perguntas de negócio abertas)

Decisões já tomadas estão em `docs/decisoes.md`. Abaixo, só o que ainda falta ela decidir. Nada daqui entra no escopo sem o ok dela.

Decisões da E2 (registro do dia, pauta, revisão da semana e PIN esquecido) já estão em D13 a D16.

Ainda abertas:
- Formato do registro com a terapeuta (pode ajustar D13 e D14).
- Modelo e firmware do Kindle.

Perguntas de negócio da E3 e da E4 (17/12, `produto`; recomendação em negrito). Situação: 1, 2, 3 e 7 RESPONDIDAS pela PO em 17/12 (opção A, D48 a D51). A 5 segue a A por consequência da 1 (D48), a CONFIRMAR quando a E3-F4 for a próxima. 4, 6, 8 e 9: perguntar quando a história que as dispara chegar (4: E3-F5-H2; 6: portão E3-F0-H1; 8: E4-F2-H8; 9: E4-F2-H9).
1. (RESPONDIDA, A, D48) **O que vai primeiro para a nuvem?** (A) **Tarefas e áreas primeiro; a terapia só depois e só se você escolher (F3 antes da F4).** Você ganha o app em dois aparelhos cedo e a terapia fica protegida mais tempo, só no aparelho; (B) tudo junto, terapia incluída (mais caro, mais risco); (C) só tarefas, sem nunca levar a terapia para a nuvem (a terapia só viaja pela cópia com código; poupa cerca de 17h).
2. (RESPONDIDA, A, D49) **Se você mexer na mesma tarefa em dois aparelhos ao mesmo tempo, o que vale?** (A) **A última mudança vence (simples, pode perder uma edição rara);** (B) o app avisa e você escolhe qual versão ficar; (C) o app junta campo a campo (mais caro, mais difícil de entender).
3. (RESPONDIDA, A, D50) **Custo do Firebase:** o plano gratuito (Spark) não pede cartão. (A) **Ficar no Spark sem cartão; se a cota acabar, a sincronização para e o app continua funcionando no aparelho;** (B) aceitar o plano pago com cartão e limite de gasto (foge do "custo zero", D5). O `arquiteto` confere as cotas no portão E3-F0-H1.
4. (perguntar quando a E3-F5-H2 chegar) **Recuperação pela conta Google:** hoje, perdeu o código e o PIN, perdeu a terapia (D16). (A) **Manter assim (mais seguro; o código no papel);** (B) deixar guardar uma cópia do código no Google (mais cômodo, menos seguro: quem tomar a conta abre a terapia). O `seguranca` reavalia na E3-F5-H2.
5. (A por consequência da 1, D48; confirmar quando a E3-F4 for a próxima) **Terapia na nuvem: ligada por você ou automática?** (A) **Desligada até você ligar (por aparelho);** (B) ligada ao entrar com Google.
6. (perguntar quando o portão E3-F0-H1 chegar) **Idioma e fuso por pessoa (D32):** decidir no portão da E3. (A) **Manter o relógio do aparelho e português só para você (nada a fazer);** (B) criar escolha de idioma e fuso (cerca de 3 a 4h a mais, não está na lista).
7. (RESPONDIDA, A, D51) **Ordem das etapas:** (A) **manter E2, depois E3, depois E4 (D40);** (B) subir as rotinas (E4-F1, cerca de 17h) antes da nuvem, para ter o valor diário mais cedo; a nuvem depois já sincroniza as rotinas (a E4-F1-H9 some e cada história da E3 cresce um pouco).
8. (perguntar quando a E4-F2-H8 chegar) **"Tarefa que se repete" é diferente de "rotina"?** (A) **Não: é só mais uma opção de repetição da rotina (tira a E4-F2-H8, poupa cerca de 2h30);** (B) sim: a tarefa se repete só depois de feita, com o prazo andando.
9. (perguntar quando a E4-F2-H9 chegar) **Lista "o que levar / perguntar": é a mesma pauta da terapia?** (A) **Sim, reaproveita a pauta (E2-F5-H1) e fica dentro do cofre;** (B) lista separada, fora da terapia, para qualquer compromisso (consulta, visita), sem dado sensível.

## Dívida técnica


#### Exigências do `seguranca` ao PR da E2-F3-H3 (18/12)

- [ ] **Antes da E2-F4 (média)**: `gravarDados` (e `trocarPin`, `trocarCodigo`, reembrulhar) confirma que o envelope ainda é o do cofre aberto antes de gravar (ex.: decifrar o envelope lido com a chave aberta e recusar com `cofre-quebrado` ou `conflito-gravacao` se falhar). Caso real: aba B com chave antiga, aba A apaga e recria o cofre, e a B gravaria por cima das fechaduras do cofre novo. Tem teste automatizado (aba B com chave antiga não grava e o cofre novo continua legível).
- [ ] **Antes da E2-F4 (baixa)**: `abrirComPin` e `abrirComCodigo` releem o texto do envelope depois do `await` longo (PBKDF2) e recusam se mudou (outra aba apagou nesse intervalo).
- Conhecido (baixa): se a aba B errar o PIN durante o apagar da aba A, o freio pode recriar a chave `terapia-freio`; o resultado é "quebrado" e basta apagar de novo. Sem correção agora.
- [ ] **E2-F3-H2 (cópia)**: o texto do aviso e o de sucesso de apagar dizem que uma cópia antiga em arquivo continua abrindo com o código antigo.
- [ ] **E2-F2-H3 (esqueci o PIN)**: na tela, o código de recuperação aparece primeiro e "Apagar e recomeçar" fica como última saída.

### Dívidas da E2-F3-H3, arquiteto 18/12

- Dívida: se a aba B está com a terapia aberta e a aba A apaga, a B continua com a chave na memória (gravarDados falha com cofre-inexistente e nada é recriado); melhoria futura: o evento storage tranca a aba B.
- Dívida pequena de texto: se sobrar só o freio e ela tentar criar o cofre, o erro cofre-ja-existe mostra 'Já havia uma terapia protegida...', enganoso para resto de apagamento (a tela redesenha como cofre quebrado e oferece apagar).

- ~~Extrair `folha-base.js` (abrir, inert, Tab, Esc) quando surgir a terceira folha.~~ Paga na E1-F3-H2: `componentes-folha.js` (`criarFolha`) é usado por `editar.js`, `folha-restaurar.js` e as folhas das áreas.

- Cópias antigas de `criarIcone` (classe fixa `icone` ou `icone-botao`) em `componentes-form.js`, `bloco-dados.js` e `abas.js`: trocar por `criarIcone(desenho, classe)` de `app/js/telas/icone.js`.

- `--casa` (marrom) também é usada como cor de ERRO (`.erro`, `.erro-geral`, botões de apagar) em `componentes.css`: criar uma variável própria (ex.: `--erro`) para que mudar a cor da área Casa não mude a cor dos avisos de erro.

## Pendências

Ver `docs/decisoes.md`, seção "Pendências em aberto".
