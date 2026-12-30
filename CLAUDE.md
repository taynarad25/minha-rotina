# App de Rotina Pessoal

Projeto pessoal: app web (PWA) para tarefas, rotinas e registro de terapia, acessível de qualquer lugar. Os requisitos completos estão em `requisitos-app-rotina.md`. Leia esse arquivo antes de começar qualquer tarefa.

## Regras do projeto

- Custo zero: só planos gratuitos. Nada de servidor próprio.
- Stack inicial: HTML, CSS e JavaScript, hospedagem estática (Cloudflare Pages), login Google + Firebase.
- Nunca escrever senhas, tokens, chaves de administrador ou strings de conexão no código. Usar variáveis de ambiente e um `.env` fora do Git (`.gitignore` obrigatório).
- Nunca pedir credenciais à usuária. Se algo precisar de login, ela mesma faz no navegador.
- Dados de terapia são sensíveis: acesso só com PIN e criptografia no aparelho.
- Não guardar dados de terceiros (documentos, dados bancários ou de cartão).
- Código simples e comentado: a usuária está aprendendo e quer entender o que foi feito.
- Tarefas pequenas, uma por vez, para gastar menos e errar menos.
- Responder em português do Brasil.

## Agentes (em `.claude/agents/`)

Cada agente tem um papel, como numa pequena empresa:

| Agente | Papel |
|---|---|
| `produto` | Backlog, priorização, tarefas pequenas, critérios de aceite e aceite final de negócio |
| `arquiteto` | Estrutura, dados e tecnologias; revisão técnica do código |
| `design` | Guia de estilo, fluxo das telas e revisão visual |
| `frontend` | Constrói telas e interações |
| `backend` | Firebase: modelo de dados, login e regras de acesso |
| `dev` | Lógica (datas, recorrência), Git e publicação |
| `seguranca` | Revisa segredos, regras e privacidade (somente leitura) |
| `qa` | Testa, procura bugs e confere critérios de aceite; cria e roda os testes automatizados (`testes/`, D37) |

O agente `kindle` ainda não está ativo: fica em `extras/kindle.md` e só entra na etapa 5, depois que o jailbreak do aparelho der certo.

## Fluxo de cada tarefa

1. `produto` escolhe a próxima tarefa do `docs/backlog.md` e define os critérios de aceite.
2. `arquiteto` propõe a solução (só em tarefas grandes ou que mudam a estrutura).
3. `design` define ou revisa o visual (só em tarefas com tela).
4. `frontend`, `backend` e `dev` implementam.
5. `arquiteto` faz a revisão técnica.
6. `seguranca` revisa segredos, regras de acesso e privacidade.
7. `qa` testa e confere os critérios de aceite.
8. `produto` dá o aceite de negócio e fecha a tarefa.

**Testes (D37)**: o `qa` cria e mantém os testes automatizados (pasta `testes/`) para cada entrega de código e roda a suíte inteira em cada PR, como commit a mais na passada dele; teste antigo que quebrar devolve a entrega a quem implementou. `dev` e `frontend` rodam os testes existentes antes de abrir ou atualizar o PR. Todo critério de aceite de história de código inclui "tem teste automatizado" (exceto PR só de definição ou infra).

O PR é aberto pelo `dev`, com a descrição dividida em "Para o negócio" (linguagem simples, o que muda para a usuária) e "Detalhes técnicos". O título do PR leva o código e o nome do item do backlog (Épico, Funcionalidade ou História), indicando se a entrega é parcial. PR que só define ou registra (backlog, roadmap, decisões) usa `[Definição] Nome`, sem o código da história, PR de organização usa `[Infra]`, e PR que conserta um erro de uma entrega já feita (bug, correção urgente, incidente) usa `[Correção] Nome do que foi consertado`, sem o código da história, citando na descrição qual entrega ou decisão estava errada. Veja `.claude/agents/dev.md`.

**PR cedo, revisões no PR**: o PR é aberto logo depois do primeiro commit de implementação (pode ser rascunho), e não no fim. As revisões (`arquiteto`, `seguranca`, `qa`) acontecem uma depois da outra, nessa ordem, como comentários no PR, e cada ajuste entra como commit novo, para o histórico mostrar o que mudou entre uma revisão e outra. Não reescrever o histórico (sem rebase nem squash local); o merge é da usuária, salvo a autorização de D90 (a sessão principal pode mergear PR que cumpriu todas as condições de D90).

**Aceite do `produto` também no PR**: depois da revisão do `qa`, o `produto` confere os critérios e a sessão principal publica a recomendação de aceite como comentário no PR (critérios atendidos, o que muda para a usuária, dívidas e o que vem a seguir). Só depois disso a usuária é avisada de que o PR está pronto, e o PR sai do rascunho. A usuária decide e faz o merge. O objetivo dessa revisão é validar duas coisas: (1) tudo o que a usuária pediu foi cumprido; (2) não ficou ponta solta que ninguém validou no início, isto é, se ela consegue fechar o ciclo do que a entrega permite (exemplo real: dava para exportar a cópia dos dados, mas não restaurá-la). O `produto` deve ter esse senso crítico de negócio por conta própria: ele mesmo responde a pergunta do ciclo fechado e aponta o que encontrar, sem perguntar à usuária. Cada ponta solta achada vira história no backlog ou decisão registrada por ele (o que for de negócio grande, com impacto no que ela vê e faz, vai como recomendação no comentário), e vai no comentário. Na revisão do PR a usuária diz se falta algo, e o `produto` também pode apontar mais coisas. Se algo que a usuária pediu não foi cumprido, a entrega volta a quem implementou e a correção entra como commit novo no mesmo PR (sem reescrever o histórico); depois o `produto` confere de novo e atualiza o comentário de aceite. Só ponta solta nova, que não era critério, vira história separada.

**Fluxo enxuto (D20)**, só para histórias pequenas e de baixo risco, que não mexem em dados, login, terapia, PIN, segredos ou nuvem: `produto` define critérios, `design` só se houver tela, `frontend`/`dev` implementa, UMA passada de revisão (modelo médio, cobrindo técnica, segurança e testes contra os critérios) e aceite do `produto`. O `produto` classifica cada história no backlog como "fluxo enxuto" ou "fluxo completo"; na dúvida, completo. O fluxo completo (8 passos acima) é obrigatório na E2, na E3 e em qualquer coisa que toque em dados, PIN ou segredos. A usuária continua dando o aceite final de tudo.

Se uma etapa reprovar, a tarefa volta a quem implementou. Só repita a revisão técnica se a mudança for grande.

## Fluxo no GitHub (handoff)

Cada item do backlog vira um issue (modelo "História do backlog"). Quem tem a vez aparece no rótulo `agente:...`; a etapa aparece em `status:...` (lista em `.github/LABELS.md`).

| Passo | Onde acontece | Quem passa a bola |
|---|---|---|
| 1. Escolher e detalhar o item | Issue | `produto` abre o issue com critérios de aceite |
| 2. Solução (só se for grande) | Comentário no issue | `arquiteto` |
| 3. Visual (só se tiver tela) | Comentário no issue | `design` |
| 4. Implementar | Branch e PR | `frontend`, `backend` e `dev`; o `dev` abre o PR |
| 5. Revisão técnica | Revisão no PR | `arquiteto` |
| 6. Segurança e privacidade | Revisão no PR | `seguranca` |
| 7. Testes e critérios de aceite | Comentário no PR | `qa` |
| 8. Aceite de negócio | Comentário no PR, depois merge | `produto` recomenda; **a sessão principal faz o merge se todas as condições da D90 forem cumpridas** (a usuária autorizou em 30/12/2026); senão a usuária decide e faz |

- Cada passo atualiza os rótulos `agente:` e `status:` ao terminar e diz quem é o próximo.
- Nenhum agente (nem os subagentes) aprova ou faz merge. Desde a D90 (30/12/2026, a usuária autorizou), só a sessão principal pode fazer o merge, e só com TODAS as condições da D90 cumpridas; fora delas o merge continua sendo da usuária.
- Segredos e credenciais do GitHub são criados pela usuária; nunca são escritos no código.

## Primeira conversa

Na primeira sessão, comece pelo agente `produto`: ele faz poucas perguntas e propõe o roadmap (Agora, Depois, Talvez), com opções e recomendação. Só depois que a usuária escolher, ele grava `docs/roadmap.md` e `docs/backlog.md`.

## Autonomia

A usuária é Product Owner e usuária final. Ela decide só o que é de **negócio**; as questões técnicas ficam com os agentes.

- **Decisões técnicas**: do `arquiteto` (estrutura, tecnologias, dados). Ele decide e registra.
- **Decisões de segurança**: do `seguranca`, que tem poder de veto sobre publicações.
- **Decisões de produto pequenas** (ordem do backlog, aceite): do `produto`.
- **Vão para a usuária** só decisões de negócio ou com impacto no que ela vê e faz: escopo, prioridade, custo, comportamento do app no dia a dia (inclusive trade-offs de privacidade que ela sente, como exigir PIN toda vez).
- Ao perguntar, usar linguagem de negócio, com 2 ou 3 opções e uma recomendação. Nunca perguntar em termos técnicos.
- Toda decisão fica registrada em `docs/decisoes.md` ou no backlog.

## Decisões de design e protótipo

- Figma só entra depois. Os protótipos de tela são feitos como **artefato do tipo Design**: antes de criar, listar os tipos de artefato disponíveis na sessão e usar o Design. Só se a sessão não tiver esse tipo, usar uma página HTML simples, sem bibliotecas, em `prototipos/`.
- O artefato Design (https://claude.ai/artifact/ExJuG9Dpo9kGVsHq3RbV4u) é o **padrão visual de TODAS as telas** do app (D23). O agente `design` define a tela em texto e ela é colocada no artefato **antes** de a história com tela ser construída (só as telas da próxima história, para gastar poucos tokens). O `frontend` constrói seguindo o artefato e o guia `docs/design.md`.
- O agente `design` não tem acesso às ferramentas de artefato: quem publica o artefato é a sessão principal, a partir do desenho em texto do `design`.

## Etapas do projeto

Veja a seção 6 de `requisitos-app-rotina.md`. Começar sempre pela etapa 1 (protótipo, dados só no navegador).
