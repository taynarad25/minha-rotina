# Backlog

## Como ler

- Níveis: **Épico** (E1), **Funcionalidade** (E1-F2), **História** (E1-F2-H3). Organização decidida pela PO; pode mudar se ela preferir.
- Todo item tem nome curto com verbo. O PR cita código e nome, e diz se é parcial.
- Status: a fazer, em andamento, em revisão, feita.
- PR: "1 PR" cabe em um PR só; "parte X de Y" será entregue em partes.
- Modelos: leve (tarefa simples), médio (tela e lógica comum), forte (arquitetura, segurança).
- Visual: seguir o protótipo da tela do dia (artefato Design).
- Ordem = prioridade, de cima para baixo.

## Épicos

| Código | Nome | Status |
|---|---|---|
| E1 | Ter a tela do dia funcionando | a fazer |
| E2 | Registrar a terapia no aparelho (dados sensíveis) | a fazer, detalhar depois |
| E3 | Entrar com Google e guardar na nuvem | a fazer, detalhar depois |
| E4 | Repetir tarefas e rotinas | a fazer, detalhar depois |
| E5 | Usar sem internet (Talvez) | a fazer, detalhar depois |
| E6 | Ver o dia no Kindle (Talvez) | a fazer, detalhar depois |

## E1 Ter a tela do dia funcionando

### E1-F0 Montar a base do projeto

| Código | Nome | PR | Agente / modelo | Status |
|---|---|---|---|---|
| E1-F0-H1 | Definir a estrutura de pastas e como guardar os dados no navegador | sem código, vira decisão registrada (D10 em `docs/decisoes.md`) | arquiteto / forte | feita |
| E1-F0-H2 | Criar a base HTML, CSS, JS (pasta `app/`, manifesto e `sw.js` mínimo; o `.gitignore` já existe) | 1 PR | dev / leve | a fazer |
| E1-F0-H3 | Escrever o guia de estilo a partir do protótipo | 1 PR | design / médio | a fazer |

Critérios de aceite:
- [ ] Estrutura e formato dos dados registrados em documento curto.
- [ ] Existe `.gitignore` com `.env` e nada de segredo no repositório.
- [ ] Abrir a página mostra uma tela em branco com o estilo base (cores, fontes, espaçamentos do protótipo).
- [ ] Guia de estilo lista cores, tamanhos de toque e etiquetas/ícones por área.

### E1-F1 Ver o dia

| Código | Nome | PR | Agente / modelo | Status |
|---|---|---|---|---|
| E1-F1-H1 | Ver o que vence hoje e amanhã | 1 PR | frontend / médio | a fazer |
| E1-F1-H2 | Ver as rotinas do dia e marcar "Fui" | 1 PR | frontend / médio | a fazer |
| E1-F1-H3 | Navegar entre as abas Dia, Áreas, Terapia e Nova | 1 PR | frontend / leve | a fazer |

História H1: Como usuária, quero ver o que vence hoje e amanhã de todas as áreas, para não esquecer prazos.
- [ ] Hoje e amanhã aparecem em blocos separados.
- [ ] Cada cartão mostra título, área (etiqueta, ícone e barra) e data.
- [ ] Tarefas feitas aparecem marcadas.
- [ ] Sem tarefas, aparece uma mensagem simples ("Nada para hoje").
- [ ] Funciona no celular, sem rolagem lateral.

História H2: Como usuária, quero ver minhas rotinas do dia e tocar em "Fui", para registrar que cumpri.
- [ ] Rotinas do dia aparecem com título e o botão "Fui".
- [ ] Tocar em "Fui" muda o estado e permanece após recarregar a página.
- [ ] Nesta etapa a rotina é cadastrada com data fixa (sem repetição automática; ver E4).

História H3: Como usuária, quero trocar entre as abas, para chegar rápido ao que preciso.
- [ ] Abas Dia, Áreas, Terapia e Nova visíveis e tocáveis com o polegar.
- [ ] A aba Terapia mostra só um aviso "em breve" (a terapia é a E2).
- [ ] O app abre na aba Dia.

### E1-F2 Cadastrar e marcar tarefas

| Código | Nome | PR | Agente / modelo | Status |
|---|---|---|---|---|
| E1-F2-H1 | Criar tarefa com título, área e data | 1 PR | frontend / médio | a fazer |
| E1-F2-H2 | Marcar tarefa como feita | 1 PR | frontend / leve | a fazer |
| E1-F2-H3 | Editar e apagar tarefa | 1 PR | frontend / médio | a fazer |
| E1-F2-H4 | Guardar tudo no navegador (`repositorio.js` + `armazenamento-local.js`, ver D10) | 1 PR | dev / médio | a fazer |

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

História H4: Como usuária, quero que meus dados fiquem salvos, para não perder ao fechar a página.
- [ ] Dados permanecem após fechar e reabrir.
- [ ] Aviso curto na tela: os dados ficam só neste aparelho nesta etapa.
- [ ] Datas calculadas pelo dia local (conferir virada de dia).

### E1-F3 Organizar por áreas

| Código | Nome | PR | Agente / modelo | Status |
|---|---|---|---|---|
| E1-F3-H1 | Ver as tarefas de uma área | 1 PR | frontend / médio | a fazer |
| E1-F3-H2 | Escolher e renomear as áreas | 1 PR | frontend / médio | a fazer |

- [ ] Áreas iniciais (confirmado pela PO, D11): faculdade, trabalho, casa; todas configuráveis.
- [ ] A aba Áreas lista tarefas por área, com pendentes primeiro.
- [ ] Dá para criar, renomear e remover área; remover uma área com tarefas pede confirmação.
- [ ] Cada área mantém etiqueta, ícone e cor.

### E1-F4 Facilitar o hábito (ideia nova aprovada)

| Código | Nome | PR | Agente / modelo | Status |
|---|---|---|---|---|
| E1-F4-H1 | Ver o progresso do dia ("2 de 5 feitas") | 1 PR | frontend / leve | a fazer |
| E1-F4-H2 | Instalar o app na tela inicial do celular | 1 PR | arquiteto (decide) e dev / médio | a fazer |

História H1: Como usuária, quero ver quanto já fiz hoje, para sentir avanço sem cobrança.
- [ ] Topo da tela do dia mostra "X de Y feitas" e atualiza ao marcar.
- [ ] Sem pontos, sequências ou mensagens de cobrança.
- [ ] Sem tarefas no dia, o contador não aparece.

História H2: Como usuária, quero abrir o app pelo ícone na tela inicial, para chegar à tela do dia em um toque.
- [ ] O app tem nome, ícone e abre em tela cheia ao ser instalado pelo celular.
- [ ] Há uma dica curta de "como instalar" na primeira vez.
- [ ] Abre direto na tela do dia.

### Depois do E1 (checagens do fluxo)
- Cada PR passa por arquiteto, seguranca e qa antes do aceite do produto.
- Publicação (Cloudflare Pages) fica com o `dev`; sem custo.

## Pendências

Ver `docs/decisoes.md`, seção "Pendências em aberto".
