# Roadmap

Ordem escolhida pela usuária (PO): **Opção B**. Primeiro a tela do dia, depois a terapia no aparelho, depois a nuvem.

Legenda: [REQ] está nos requisitos. [NOVA] ideia nova, aprovada pela PO.

Maior dor: esquecer prazos e não lembrar o que levar para a terapia.
Tempo: 5h por dia ou mais nos próximos 10 dias (férias); fora das férias, no máximo 2h por dia (D17).

## Agora

**E1 Ter a tela do dia funcionando** (dados só no navegador) [REQ, etapa 1]
- E1-F0 Montar a base do projeto
- E1-F1 Ver o dia
- E1-F2 Cadastrar e marcar tarefas
- E1-F3 Organizar por áreas
- E1-F4 Facilitar o hábito [NOVA]: convite para instalar na tela inicial (o app já está instalado no celular; ícone provisório mantido, D42) e ver o progresso do dia ("2 de 5 feitas", sem pontos nem cobrança)

Rotinas NÃO fazem parte da E1 (correção de 16/12): entram na E4, junto com a repetição, no fim.

Ordem de construção: base e guia de estilo, guardar dados, abas, criar tarefa, ver hoje e amanhã, marcar feita, editar/apagar, exportar e restaurar, testes, áreas configuráveis, tarefas por área, instalar no celular e, no fim, progresso do dia (conta só tarefas). Tabela completa com dependências em `docs/backlog.md`.

**Pronto da etapa 1:** todas as histórias aceitas, app publicado e instalado no celular, e ela usando por pelo menos 5 dias seguidos sem perder dados.

**Estimativa (não é promessa; corrigida em 16/12):** cerca de 34 a 39h no total (23 histórias, sem rotinas). Nas férias (5h/dia): núcleo útil (esquecer prazos e proteger dados) em 6 dias; etapa inteira em 7 a 8 dias, mais 5 dias de uso real. Em dias de 2h: etapa inteira em 17 a 20 dias. Cabe nos 10 dias de férias, com folga.

**Antecipação da E2 (D18):** se sobrarem dias de férias depois de construir a etapa 1 inteira (passo 19), a E2 começa nelas, após o portão de validação E2-F0-H1. Os 5 dias de uso real da E1 correm em paralelo.

**Limite real (D19):** o maior atraso previsto são os tokens, não as horas. Cada história declara custo em tokens (baixo, médio, alto); as horas acima são só referência. Regras de economia em `docs/backlog.md`.

Visual: o protótipo da tela do dia (artefato Design) é o padrão visual do app.

## Depois (nesta ordem)

- **E2 Registrar a terapia no aparelho** [REQ] (antecipada para as férias, D18; começa pelo portão E2-F0-H1): PIN, criptografia, humor, pauta da sessão, revisão da semana, aviso de que dados podem ser perdidos se o navegador for limpo. Inclui o lembrete "o que levar" na tela do dia, no dia da sessão [NOVA]. Dados sensíveis. Precisa de validação do `arquiteto` e do `seguranca` antes de começar. Esboço de funcionalidades e histórias no `docs/backlog.md`; decisões da PO em D13 a D16 (`docs/decisoes.md`).
- **E3 Entrar com Google e guardar na nuvem** [REQ]: login, sincronizar entre aparelhos, regras de acesso. Os dados locais (inclusive a terapia) precisam migrar com segurança. Quebrada em 17/12 em 27 histórias (F0 portão e conta Firebase, F1 login, F2 regras, F3 tarefas e áreas, F4 terapia cifrada, F5 fechamento), cerca de 59h; começa pelo portão E3-F0-H1 (`arquiteto` e `seguranca`). A nuvem só recebe dados cifrados e a fechadura do código de recuperação. Ver `docs/backlog.md`.
- **E4 Rotinas e repetição** [REQ], no fim (ordem E1, E2, E3, E4; D40 corrigida em 16/12):
  - E4-F1 Rotinas que se repetem: "Uma vez", "Todo dia" e "Dias da semana"; aparecem na tela do dia como tarefa, com "Fui" por dia, "Pular hoje" (cancela só o dia), atrasadas só dos últimos 3 dias, lista "Minhas rotinas", editar e apagar. 8 histórias, cerca de 14 a 16h. O contador "X de Y" do dia passa a contar rotinas aqui.
  - E4-F2 (10 histórias listadas em 17/12, cerca de 22h; critérios ainda por detalhar): tarefas que se repetem, "a cada N dias", várias vezes ao dia (ex.: remédio de 8 em 8 horas), pular um dia que ainda não chegou e lista "o que levar / perguntar".

## Estimativa consolidada (17/12)

É estimativa, não promessa. Regra de horas da D17 (revisada em 17/12): história de 1 PR cerca de 1h30 a 2h; forte ou complexa 2h30 a 3h; as horas medem o esforço da PO (revisar, decidir, testar no celular). Detalhe por história nas tabelas de `docs/backlog.md` (E2: seção "Estimativa por história da E2"; E3 e E4: coluna "Horas").

| Etapa | Histórias | Horas (faixa) | Observação |
|---|---|---|---|
| E1 restante | 3 a 5 (convite de instalar, "Tudo feito", faxina de status; E1-F3-H5 e H6 só se ela sentir falta) | 4 a 6h | Mais os 5 dias de uso real, que são calendário e não horas. |
| E2 Terapia no aparelho | 16 (portão já concluído) | cerca de 35h (32 a 40h) | Quase tudo forte: cofre, PIN, cópia. Revisão completa em todas. |
| E3 Nuvem e login | 27 | cerca de 59h (52 a 68h) | Mais cara por história: login, regras, terapia cifrada, conflito entre aparelhos. |
| E4 Rotinas e repetição | 19 (F1: 9, F2: 10) | cerca de 40h (36 a 46h) | F1 já detalhada (17h com a nuvem); F2 ainda sem critérios. |
| **Total** | cerca de 65 | **cerca de 138h (124 a 160h)** | |

### Calendário

Ritmo real: a E1 estava estimada em 34 a 39h (7 a 8 dias de férias) e andou em cerca de 3 dias de calendário (15 a 17/12, 54 PRs numerados contando os de definição), ou seja, cerca de 0,4 da estimativa. Mas a E1 foi a etapa mais simples: sem login, sem segurança, sem decisão difícil. E2 e E3 têm revisões fortes, perguntas à PO e testes no celular dela, então o fator sobe.

| Faixa | Fator sobre as horas | Horas efetivas | Fim da E2 | Fim da E3 | Fim da E4 (tudo) |
|---|---|---|---|---|---|
| Otimista | 0,4 | cerca de 55h | cerca de 21/12 | cerca de 25/12 | cerca de 8/01 (3 semanas) |
| Realista (planejar por esta) | 0,6 | cerca de 83h | cerca de 23/12 | cerca de 12/01 | cerca de 29/01 (6 semanas) |
| Pessimista | 1,0 (a conta da D17 pura) | cerca de 138h | cerca de 25/12 | cerca de 5/02 | cerca de 5/03 (11 semanas) |

Premissas:
- Férias: 8 dias restantes (18 a 25/12) a 5h por dia = cerca de 40h; depois 2h por dia, 5 dias por semana = 10h por semana (D17).
- Ordem E1 resto, E2, E3, E4 (D1, D40). Etapas em série; os 5 dias de uso real da E1 correm em paralelo.
- A PO responde as perguntas de negócio no mesmo dia em que aparecem e faz o merge no mesmo dia; cada dia de espera soma ao calendário.
- Os tokens (D19) podem atrasar mais que as horas: etapa forte (E2, E3) gasta mais por história. Se faltar token, a faixa pessimista é a mais provável.
- O portão da E3 (E3-F0-H1) pode mudar a lista inteira (por exemplo, trocar o Firebase); a estimativa da E3 é a menos firme.
- Sem folgas para doença, viagem ou feriados (Natal e Ano Novo contam como dias de 2h). Refazer esta tabela ao fim de cada etapa com o ritmo medido.
- Datas: o `produto` não tem acesso ao histórico do Git; o "cerca de 3 dias" da E1 vem dos registros em `docs/` e das datas citadas pela PO. Conferir no GitHub.

## Talvez

- **E5 Usar sem internet** [REQ]: pode esperar.
- **E6 Ver o dia no Kindle** [REQ]: depende do modelo e firmware do aparelho.
- Lista de compras da casa [REQ]: pode esperar.
- Exercícios da terapeuta [REQ, opcional].
- Notificações e lembretes por push [REQ nas pendências]: fora por enquanto (exigem servidor).
- Resumo semanal de prazos [NOVA, não decidida].
- Prazos da semana em calendário [NOVA, não decidida].
- Modo noturno (tema escuro, botão para alternar) [NOVA, pedida pela PO em 15/12; fica para depois, D26].
- Idioma e fuso por pessoa, para o caso de o app ficar público com login [NOVA, ideia da PO em 16/12; decidir na E3, ver D32]: hoje os textos e as datas por extenso são em português do Brasil e o dia e a hora seguem o relógio do aparelho.
