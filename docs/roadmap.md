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
- **E3 Entrar com Google e guardar na nuvem** [REQ]: login, sincronizar entre aparelhos, regras de acesso. Os dados locais (inclusive a terapia) precisam migrar com segurança.
- **E4 Rotinas e repetição** [REQ], no fim (ordem E1, E2, E3, E4; D40 corrigida em 16/12):
  - E4-F1 Rotinas que se repetem: "Uma vez", "Todo dia" e "Dias da semana"; aparecem na tela do dia como tarefa, com "Fui" por dia, "Pular hoje" (cancela só o dia), atrasadas só dos últimos 3 dias, lista "Minhas rotinas", editar e apagar. 8 histórias, cerca de 14 a 16h. O contador "X de Y" do dia passa a contar rotinas aqui.
  - E4-F2 (detalhar depois): tarefas que se repetem, "a cada N dias", várias vezes ao dia (ex.: remédio de 8 em 8 horas), pular um dia que ainda não chegou e lista "o que levar / perguntar".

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
