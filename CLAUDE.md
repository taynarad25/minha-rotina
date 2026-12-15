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
| `qa` | Testa, procura bugs e confere critérios de aceite |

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

O PR é aberto pelo `dev`, com a descrição dividida em "Para o negócio" (linguagem simples, o que muda para a usuária) e "Detalhes técnicos". O título do PR leva o código e o nome do item do backlog (Épico, Funcionalidade ou História), indicando se a entrega é parcial. Veja `.claude/agents/dev.md`.

**Fluxo enxuto (D20)**, só para histórias pequenas e de baixo risco, que não mexem em dados, login, terapia, PIN, segredos ou nuvem: `produto` define critérios, `design` só se houver tela, `frontend`/`dev` implementa, UMA passada de revisão (modelo médio, cobrindo técnica, segurança e testes contra os critérios) e aceite do `produto`. O `produto` classifica cada história no backlog como "fluxo enxuto" ou "fluxo completo"; na dúvida, completo. O fluxo completo (8 passos acima) é obrigatório na E2, na E3 e em qualquer coisa que toque em dados, PIN ou segredos. A usuária continua dando o aceite final de tudo.

Se uma etapa reprovar, a tarefa volta a quem implementou. Só repita a revisão técnica se a mudança for grande.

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
- O agente `design` prototipa apenas duas telas: a **tela do dia** e a **tela de terapia**. As demais telas seguem o guia de estilo e o fluxo em texto.

## Etapas do projeto

Veja a seção 6 de `requisitos-app-rotina.md`. Começar sempre pela etapa 1 (protótipo, dados só no navegador).
