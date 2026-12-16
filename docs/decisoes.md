# Decisões

Registro de decisões de negócio. Mais recentes embaixo.

| # | Decisão | Quem decidiu | Motivo |
|---|---|---|---|
| D1 | Ordem das etapas: Opção B. Tela do dia, terapia no aparelho, nuvem/login, recorrência. | PO (usuária) | Resolve as duas maiores dores (prazos e terapia) no tempo das férias (5h/dia ou mais, ver D17). |
| D2 | Entram na etapa 1: instalar na tela inicial e progresso do dia ("X de Y feitas", sem pontos nem cobrança). | PO | Ajudam a criar o hábito sem aumentar muito o escopo. |
| D3 | Lembrete de terapia na tela do dia fica para a etapa da terapia (E2), não para a etapa 1. | PO | Depende do registro de terapia existir. |
| D4 | Lista de compras da casa: Talvez. | PO | Pode esperar. |
| D5 | Notificações e lembretes push: fora por enquanto. | PO | Exigem servidor; custo e complexidade. |
| D6 | Versão offline e Kindle: podem esperar (Talvez). | PO | Não são essenciais agora. |
| D7 | O protótipo da tela do dia (artefato Design) é o padrão visual do app. | PO | Aprovado por ela. |
| D8 | Níveis do backlog: Épico (E1), Funcionalidade (E1-F2), História (E1-F2-H3). Todo item tem nome curto com verbo e indica se cabe em 1 PR ou se é "parte X de Y". | PO | Para o PR citar o item e ela entender o que muda. |
| D9 | O PR traz as seções "Para o negócio" (linguagem simples) e "Detalhes técnicos". | PO | Ela precisa entender o que está sendo feito. |
| D10 | O app é um site instalável (PWA), não APK/exe. Base técnica da etapa 1: HTML, CSS e JavaScript puros (sem npm, sem build), pasta `app/`, dados no `localStorage` atrás de uma camada trocável. Detalhes abaixo. | PO (site) e arquiteto (base técnica) | Mais simples de entender, custo zero, e a troca para a nuvem na E3 mexe em um arquivo só. |
| D11 | As áreas são configuráveis (criar, renomear, remover). Começam com faculdade, trabalho e casa, e ela pode ficar só com as que quiser. | PO | Cada pessoa organiza a vida de um jeito; evita app engessado. |
| D12 | Na etapa 1, rotinas têm data fixa, sem repetição automática. A repetição chega na E4. | PO | Mantém a etapa 1 pequena; a recorrência é uma etapa própria. |
| D13 | Registro do dia (E2): humor de 1 a 5 como base, mais perguntas fixas opcionais e texto livre opcional. Ela pode preencher só o humor, ou também as perguntas, ou também escrever livremente. | PO | Meio-termo entre rapidez e liberdade: o dia comum é rápido, e em um dia específico ela registra o que quiser. |
| D14 | Pauta da sessão (E2): lista de itens (falar, perguntar, levar), com um toque para riscar. | PO | Simples de usar e alimenta o "o que levar" na tela do dia. |
| D15 | Revisão da semana (E2): resumo automático, com humor ao longo dos dias e itens da pauta ainda abertos. | PO | Não exige escrita extra e mostra algo útil com pouco esforço. |
| D16 | PIN esquecido (E2): código de recuperação para ela anotar fora do app, junto com aviso claro ao criar o PIN. Detalhe técnico fica com `seguranca`. | PO | Evita perder a terapia se esquecer o PIN, sem enfraquecer a proteção. |
| D17 | Disponibilidade da PO (fato, corrige registro anterior de "5h por semana"): 5h por dia ou mais nos próximos 10 dias (férias); fora das férias, no máximo 2h por dia. | PO | Base das estimativas do backlog e do roadmap. |
| D18 | A E2 (terapia no aparelho) começa ainda nas férias, logo depois de construída a etapa 1 inteira (passo 16), se sobrarem dias. Os 5 dias de uso real da E1 rodam em paralelo com a E2. Antes de qualquer código da E2, passa o portão E2-F0-H1 (validação do `arquiteto` e do `seguranca`). O formato do registro com a terapeuta continua pendente e não bloqueia a base de PIN e criptografia. | PO | A terapia é a segunda maior dor e as férias são o período de mais tempo. Esperar o núcleo útil só deixaria a E1 pela metade; terminar a E1 primeiro mantém o hábito de uso diário ao fim das férias. |
| D19 | Restrição do projeto: o maior limite real é o gasto de tokens (uso do Claude), não o tempo. Estimativas em horas não bastam: cada história declara um custo relativo em tokens (baixo, médio ou alto) além do modelo. Regras de economia ficam em `docs/backlog.md`, seção "Como ler". | PO | Os tokens serão o maior atraso. |
| D20 | Fluxo enxuto de revisão, só para histórias pequenas e de baixo risco (que não mexem em dados, login, terapia, PIN, segredos ou nuvem). Passos: `produto` define critérios; `design` só se houver tela; `frontend`/`dev` implementa; UMA passada de revisão (modelo médio) cobrindo técnica, segurança e testes contra os critérios de aceite; aceite do `produto`. O `produto` classifica o risco de cada história e anota "fluxo enxuto" ou "fluxo completo" no backlog; na dúvida, completo. O fluxo completo de 8 passos é obrigatório na E2, na E3 e em qualquer coisa que toque em dados, PIN ou segredos. A PO continua dando o aceite final de tudo. | PO (usuária) | Economizar tokens (D19) sem perder qualidade onde há risco. |
| D21 | A E2 começa depois da etapa 1 inteira; a PO deixou a decisão a critério do `produto`. Reavaliar quando a E1 estiver perto de terminar. | PO / `produto` | Ela não sabe quando a terapia começa; terminar a E1 primeiro mantém o hábito diário e poupa tokens. Ajusta o D18 (que previa começar a E2 "se sobrarem dias"). |
| D22 | Contra o risco de perder dados guardados só no navegador: reforçar o aviso (já feito no PR 6) E TAMBÉM criar um botão "exportar cópia", como história própria (E1-F2-H5). "Importar cópia" fica como pergunta futura, sem história por ora. | PO (usuária) | O aviso sozinho não devolve dados perdidos; uma cópia em arquivo dá uma saída real, sem custo e sem nuvem. |
| D23 | O artefato Design é o padrão visual de TODAS as telas (não só dia e terapia). O `design` desenha em texto e a tela entra no artefato antes da história com tela, só as da próxima história (economia de tokens, D19). Já estão lá as telas da etapa 1; a tela completa de terapia entra antes da E2. | PO | Ter um único lugar com todas as telas, para ela aprovar o visual antes de construir. |
| D24 | Ao remover uma área que tem tarefas, o app pergunta na hora: remover a área e manter as tarefas (ficam em "Sem área") ou remover a área e apagar as tarefas (não dá para desfazer). | PO | Ela decide caso a caso, sem risco de perder tarefas sem querer. |
| D25 | Limite de datas da tarefa: de 01/01/2020 até hoje + 10 anos (calculado ao salvar, no dia local); fora disso não salva e mostra erro no campo de data. Decidido pela usuária. | PO (usuária) | Evita datas digitadas por engano (ex.: ano 0021 ou 2206). Regra em `datas.js` (`dataDentroDoLimite`). |
| D26 | Ícone do canto da tela Dia vira uma engrenagem que abre "Gerenciar áreas" (o desenho anterior parecia um sol e sugeria modo noturno). Modo noturno fica no "Talvez" do roadmap, para decidir depois. | PO (usuária) | O desenho antigo parecia um sol e confundiu; o modo noturno não é prioridade agora. |
| D27 | O app é publicado agora em endereço público sem login. Nesta etapa os dados ficam só no aparelho (quem abre o endereço vê o app vazio), então o login com Google entra junto com a nuvem, na etapa 3 (E3). O endereço não deve ser divulgado. Alternativa descartada por ora: trancar o endereço com o login do Cloudflare. | PO (usuária) | Hoje o login protegeria só a porta, não os dados; ele passa a ser obrigatório quando houver dados na nuvem e, depois, a terapia. |
| D28 | Ao marcar uma tarefa como feita na tela Próximas, ela some da lista (com Desfazer, como na tela Dia) e passa a aparecer no bloco "Feitas hoje" no fim da tela Dia (E1-F1-H6; a PO escolheu bloco na tela Dia, não tela separada; histórico de dias anteriores fica como ideia futura, não decidida). Nota: a PO quer também o histórico completo de todas as tarefas feitas, de todo o tempo, em tela própria; virou a história E1-F1-H7 "Ver o histórico de tarefas feitas" (depende do `feitaEm` da E1-F1-H6). | PO (usuária) | A lista de Próximas é para ver o que vem pela frente. |
| D29 | Nas telas de tarefas feitas (bloco "Feitas hoje", E1-F1-H6, e histórico, E1-F1-H7), a primeira versão só permite ver e desmarcar; editar e apagar ficam de fora. | PO (usuária) | Mantém a primeira entrega pequena; dá para pedir editar e apagar depois. |
| D30 | Campo `feitaEm` na tarefa (arquiteto): texto com o dia e a hora locais em que foi marcada como feita, no formato `AAAA-MM-DDTHH:MM:SS` (sem fuso, hora do relógio do aparelho). Gravado ao marcar, apagado ao desmarcar, intocado ao editar. Tarefas feitas antes do campo ficam sem `feitaEm`: não entram em "Feitas hoje" e vão para o grupo "Sem data de conclusão" no fim do histórico. | arquiteto | O app sabe quando cada tarefa foi concluída (para "Feitas hoje" e para o histórico) sem inventar datas para as antigas. |
| D31 | Tarefa marcada como feita sai do bloco de origem (inclusive Hoje) e vai para "Feitas hoje" (PO, 16/12; contra a sugestão do arquiteto de mantê-la riscada em Hoje). Hoje mostra só o que falta. Contador "X de Y" (E1-F4-H1): X = feitas hoje com data de hoje; Y = X + pendentes de Hoje; atrasadas e próximas feitas aparecem no bloco, mas não entram no contador. | PO (escolha) | Hoje mostra só o que falta e "Feitas hoje" reúne tudo o que foi concluído no dia. |
| D32 | Datas na tela sempre em DD/MM/AAAA e "agora" sempre no horário de Brasília (America/Sao_Paulo), não importa o fuso do aparelho (PO, 16/12). Detalhes abaixo. Altera a regra "dia local do aparelho" da D25 e o formato de `feitaEm` da D30 (só o relógio muda). | PO (pedido) e arquiteto (solução) | Dia, hora de conclusão e saudação seguem Brasília mesmo com o celular em outro fuso; datas aparecem como 16/12/2026. |

### D32: Brasília e DD/MM/AAAA (arquiteto)

- **"Agora em Brasília".** Um formatador `Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', hourCycle: 'h23', year, month, day, hour, minute, second: '2-digit'/'numeric' })` criado uma vez no topo de `datas.js`; `formatToParts(new Date())` devolve ano, mês, dia, hora, minuto e segundo de Brasília. Sem biblioteca. Descartado: somar 3 horas ao UTC (errado se o Brasil voltar ao horário de verão) e `toLocaleString` com texto para reinterpretar (frágil).
- **`datas.js`.** Só duas funções leem o relógio: `hoje()` e `agoraLocal()` (renomear para `agoraBrasilia()`, mesmo formato `AAAA-MM-DDTHH:MM:SS`, agora com as partes de Brasília; hoje() = primeiros 10 caracteres). Nova `horaBrasilia()` (número 0-23) para a saudação em `dia.js`, no lugar de `new Date().getHours()`. `formatarData`, `lerData`, `somarDias`, `dataValida` e `dataMaxima` ficam como estão: são só conta de calendário feita com ano/mês/dia (meio-dia, componentes locais), não dependem de fuso. O limite de 10 anos (D25) passa a partir do `hoje()` de Brasília sozinho, pois `dataMaxima(base = hoje())`. Atualizar os comentários do arquivo ("dia local" vira "dia de Brasília"). `armazenamento-local.js` guarda `atualizadaEm` em UTC (`toISOString`), que não aparece na tela: não muda.
- **Dados já gravados.** Sem migração. Datas continuam `AAAA-MM-DD`. `feitaEm` antigos foram gravados na hora do aparelho; se era Brasília (caso da PO), estão certos. Mesmo formato, então nada quebra.
- **Exibição única.** `formatarParaExibir(texto)` (já existe, DD/MM/AAAA) é a única forma de mostrar data. Nova `diaDaSemana(texto)` em `datas.js` (`lerData(texto).toLocaleDateString('pt-BR', { weekday: 'long' })`, seguro porque `lerData` monta a data pelos componentes). Telas: o cabeçalho do Dia mostra "terça-feira, 15/12/2026"; títulos de grupo em Próximas e no histórico mostram "Sexta-feira, 18/12/2026" (primeira letra maiúscula, sempre com o ano); atrasadas mostram "ontem" ou DD/MM/AAAA; campos "Feita em" etc. usam `formatarParaExibir(feitaEm.slice(0, 10))`. Proibido `toLocaleDateString` com `day`/`month`/`year` nas telas (só `weekday`); nomes de mês deixam de aparecer. Funções com comparação de ano (`mesmoAno`) em `dia.js` e `proximas.js` somem.
- **Campo de data do formulário.** O `input type="date"` nativo mostra o formato do aparelho e não dá para forçar DD/MM/AAAA. Decisão: trocar por `input type="text" inputmode="numeric" placeholder="DD/MM/AAAA"` com máscara simples (insere as barras ao digitar, máx. 10 caracteres). Nova `lerDataExibida(texto)` em `datas.js`: devolve `AAAA-MM-DD` ou `null` se não for DD/MM/AAAA; ao salvar, converter e passar por `dataDentroDoLimite` (D25), com a mesma mensagem de erro. Ao editar, preencher com `formatarParaExibir`. Efeito para a PO: some o calendário de escolher o dia; fica digitar a data. Alternativa mantida em aberto: manter o campo nativo (calendário, mas formato depende do celular; em celular em português já sai DD/MM/AAAA). Recomendado o campo de texto, por atender ao pedido em qualquer aparelho; a PO deve confirmar que aceita perder o calendário.
- **Testes necessários.** Rodar a suíte com fuso do aparelho diferente de Brasília (`TZ=Asia/Tokyo`, `TZ=UTC` e `TZ=America/Los_Angeles`, via variável de ambiente no Node) e `Date` simulado: (1) 2026-12-16T01:30Z = 15/12 22:30 em Brasília: `hoje()` = `2026-12-15`, `agoraBrasilia()` = `2026-12-15T22:30:00`; (2) 2026-12-16T02:59:59Z (23:59:59 em Brasília) e 03:00:00Z (00:00:00, vira o dia); (3) saudação nos limites 11h59/12h/17h59/18h em Brasília; (4) `dataMaxima` no dia 29/02 e no fim do dia em Brasília; (5) `formatarParaExibir`, `diaDaSemana` e `lerDataExibida` (aceita 05/03/2026, rejeita 31/02/2026, 5/3/2026, 2026-03-05 e texto vazio); (6) `feitaEm` gravado por `atualizarTarefa` usa Brasília e "Feitas hoje"/contador (D31) usam o mesmo `hoje()`; (7) nenhum texto de tela com nome de mês (busca por `toLocaleDateString` com `month` no código).
- **Para mudar depois.** Tudo concentrado em `datas.js` (fuso e formato); trocar de fuso é mudar uma string. O formato guardado não muda, então não há dado a converter.

### D30: detalhes de `feitaEm` (arquiteto)

- **Formato.** Mesmo espírito das datas do app (dia local, nunca UTC): `2026-12-16T14:30:05`. O dia é `feitaEm.slice(0, 10)` (compara com `hoje()` e agrupa o histórico); a hora serve para ordenar do mais recente ao mais antigo (texto ordena certo). Descartado: só o dia (perde a ordem dentro do dia) e `toISOString()` (UTC erra o dia às 21h-23h59 no Brasil; o `atualizadaEm` tem esse limite e por isso não serve de data de conclusão).
- **Onde é gravado.** Em `repositorio.js`, na função `atualizarTarefa`: assim marcar na tela Dia, nas Próximas, no histórico, no Desfazer e no editor passam todos pela mesma regra, e a troca para a nuvem (E3) leva a regra junto. Nenhuma tela grava `feitaEm` sozinha. `armazenamento-local.js` não muda.
- **Regras.** `mudancas.feita === true`: grava `feitaEm = agora local`, mas só se a tarefa ainda não tiver (reenviar `feita: true` não muda a hora). `mudancas.feita === false`: remove o campo (`feitaEm: null` na chamada; ao ler, trate `null`, `undefined` e ausente do mesmo jeito). Editar título, data, área ou observação não mexe em `feitaEm`. `criarTarefa` não cria o campo.
- **Tarefas antigas.** Sem migração: não se reescreve nenhum dado. H6 só mostra as com `feitaEm` de hoje. H7 junta as sem `feitaEm` no grupo final "Sem data de conclusão", ordenadas pela data da tarefa (mais recente primeiro). Descartado: usar `atualizadaEm` como data aproximada, porque qualquer edição posterior (ou o Desfazer) o muda e o histórico mostraria um dia que não aconteceu; a PO prefere honestidade a precisão falsa. Como o app é novo, esse grupo tende a ser pequeno.
- **Exportação (E1-F2-H5).** Exporta o campo como está, sem conversão (texto simples, legível). Não precisa de passo extra além de rodar depois deste.
- **Paginação do histórico (H7).** Sem biblioteca: ordenar tudo, agrupar por dia e desenhar os 30 grupos mais recentes, com botão "Mostrar mais" que soma mais 30 (o grupo "Sem data de conclusão" vem por último, também limitado). Centenas de cartões são leves sem isso, então o botão só aparece se passar do limite.
- **Tarefa feita hoje sai do bloco Hoje?** Superado pela D31: a tarefa feita sai do Hoje e vai para "Feitas hoje" (escolha da PO). A recomendação original (mantê-la no Hoje) não vale mais.
- **O que o frontend implementa.** (1) Em `datas.js`: `agoraLocal()` devolvendo `AAAA-MM-DDTHH:MM:SS` no relógio local. (2) Em `repositorio.js`: `atualizarTarefa` aplica as regras acima (ler a tarefa com `listarTarefas`, decidir, gravar). (3) Telas só lêem `feitaEm`: `slice(0,10)` para o dia; ordenar por `feitaEm` decrescente. (4) Desfazer na tela chama `atualizarTarefa(id, { feita: false })` e o campo some sozinho. O Desfazer de um "desmarcar" grava uma hora nova em `feitaEm` (a original se perdeu ao desmarcar); isso é aceitável.
- **Para mudar depois.** `feitaEm` é um campo opcional novo; trocar o formato exigiria converter os valores já gravados (um laço simples ao ler). O risco é baixo.

## D10: base técnica da etapa 1 (arquiteto)

**1. Site instalável (PWA).** Um site que o celular deixa "instalar" na tela inicial. Precisa de um `manifest.webmanifest` (nome, ícone, tela cheia) e de um `sw.js` mínimo. Na etapa 1 o `sw.js` não guarda nada para uso offline (isso é a E5). Descartado: APK/exe, pois exigem loja ou instalador, e atualizar viraria trabalho extra.

**2. Linguagem e ferramentas: HTML, CSS e JavaScript puros.** Sem npm, sem framework, sem etapa de "build". O código roda como está escrito, e abrir o arquivo no editor mostra exatamente o que o navegador usa. Usamos módulos nativos do navegador (`<script type="module">`) para dividir o código em arquivos pequenos. Descartado: React/Vue (muitos conceitos novos e ferramentas para quem está aprendendo; só valeria com telas muito complexas). Quando entrar o Firebase (E3), carregamos o SDK por módulo, sem criar um build.

**3. Hospedagem: Cloudflare Pages (plano gratuito).** Já combinado nas regras do projeto. Publica a pasta `app/` direto do GitHub, sem servidor e sem "dormir". Descartado: Vercel e Netlify (também servem, mas não trazem vantagem para este caso). Sem build, a configuração é só apontar a pasta `app/`.

**4. Estrutura de pastas.**
```
app/                      tudo que vai para o ar
  index.html              página única; as abas trocam o conteúdo
  manifest.webmanifest    nome, ícone e cores para instalar
  sw.js                   service worker mínimo (sem offline na E1)
  css/
    base.css              cores, fontes, espaçamentos (vem do guia de estilo)
    componentes.css       cartão, aba, botão, etiqueta de área
  js/
    main.js               ponto de entrada: abre a aba Dia e liga as abas
    datas.js              funções de data (hoje, amanhã, dia local)
    dados/
      repositorio.js      as ÚNICAS funções que as telas usam para ler/gravar
      armazenamento-local.js   implementação da etapa 1 (localStorage)
    telas/
      dia.js  areas.js  terapia.js  nova.js
  icones/                 ícones do app (vários tamanhos)
docs/                     decisões, backlog, guia de estilo
prototipos/               só se o artefato Design não estiver disponível
```
Regra de ouro: as telas (`telas/`) nunca chamam `localStorage` diretamente. Elas só chamam o `repositorio.js`. Futuramente (E6) a versão leve para e-ink será uma página `app/dia.html` separada, só de leitura, sem JavaScript pesado, que reutiliza `datas.js` e o repositório.

**5. Dados no navegador (etapa 1).** Ficam no `localStorage` (chave `rotina:v1`), como um único texto JSON. Descartado: IndexedDB (mais complexo e desnecessário para algumas centenas de itens). Formato:
- `versao`: número do formato, para poder migrar depois.
- `areas`: `{ id, nome, cor, icone }`
- `tarefas`: `{ id, titulo, areaId, data, feita, observacao, atualizadaEm }`
- `rotinas`: `{ id, titulo, data, fui, lista, atualizadaEm }` (na E4 ganha o campo `repete`; os existentes continuam valendo).
- Datas são texto `AAAA-MM-DD` no dia local da usuária (nunca hora UTC), para a virada de dia não bagunçar "hoje" e "amanhã".
- `id` é um texto único gerado no aparelho (`crypto.randomUUID()`), assim funciona igual na nuvem e dá para juntar dados de dois aparelhos.
- `atualizadaEm` (data e hora) existe desde já, para a E3 saber qual versão é mais nova.
- Terapia (E2) NÃO entra nesta chave: terá chave própria, guardada já criptografada.

**6. Como trocar pela nuvem na E3 sem reescrever.** O `repositorio.js` expõe funções como `listarTarefas()`, `salvarTarefa(t)`, `apagarTarefa(id)`, `listarAreas()`, todas assíncronas (devolvem "promessa", mesmo que hoje a resposta seja imediata). Na E3 cria-se `armazenamento-firebase.js` com as mesmas funções e muda-se uma linha no repositório. As telas não mudam. Dificuldade de desfazer: média. Se o formato dos dados mudar, usa-se o campo `versao` e uma função de migração.

**7. Limite conhecido.** Se a usuária limpar os dados do navegador, perde tudo (aviso previsto na E1-F2-H4). Segurança confere na revisão que não há segredo no código; nesta etapa não há nenhum, e as chaves públicas do Firebase (E3) entram por configuração, nunca senhas ou chaves de administrador.

## Pendências em aberto

- Modelo e firmware do Kindle (não atualizar o aparelho antes de descobrir).
- Formato do registro de terapia: combinar com a terapeuta.
- A ordem B (terapia no aparelho antes da nuvem) precisa de validação do `arquiteto` e do `seguranca` antes de começar a E2 (vira a história E2-F0-H1, D18).
- "Resumo para a psicóloga": a PO mencionou, mas ainda não explicou o formato (o que entra, como é entregue). Ela vai esclarecer. Não inventar o formato; não bloqueia a base da E2. Relacionado à pendência do formato do registro de terapia.
- Fluxo enxuto (D20): resolvido. A PO decidiu e a regra foi aplicada em `CLAUDE.md` e nos agentes.
