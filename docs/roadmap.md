# Roadmap

Ordem escolhida pela usuária (PO): **Opção B**. Primeiro a tela do dia, depois a terapia no aparelho, depois a nuvem.

Legenda: [REQ] está nos requisitos. [NOVA] ideia nova, aprovada pela PO.

Maior dor: esquecer prazos e não lembrar o que levar para a terapia.
Tempo: pelo menos 5h por semana nos próximos 10 dias (férias). Depois, menos (valor ainda não informado).

## Agora

**E1 Ter a tela do dia funcionando** (dados só no navegador) [REQ, etapa 1]
- E1-F0 Montar a base do projeto
- E1-F1 Ver o dia
- E1-F2 Cadastrar e marcar tarefas
- E1-F3 Organizar por áreas
- E1-F4 Facilitar o hábito [NOVA]: instalar na tela inicial e ver o progresso do dia ("2 de 5 feitas", sem pontos nem cobrança)

Visual: o protótipo da tela do dia (artefato Design) é o padrão visual do app.

## Depois (nesta ordem)

- **E2 Registrar a terapia no aparelho** [REQ]: PIN, criptografia, humor, pauta da sessão, revisão da semana, aviso de que dados podem ser perdidos se o navegador for limpo. Inclui o lembrete "o que levar" na tela do dia, no dia da sessão [NOVA]. Dados sensíveis. Precisa de validação do `arquiteto` e do `seguranca` antes de começar.
- **E3 Entrar com Google e guardar na nuvem** [REQ]: login, sincronizar entre aparelhos, regras de acesso. Os dados locais (inclusive a terapia) precisam migrar com segurança.
- **E4 Repetir tarefas e rotinas** [REQ]: recorrência diária, semanal, a cada N dias; lista "o que levar / perguntar" da rotina.

## Talvez

- **E5 Usar sem internet** [REQ]: pode esperar.
- **E6 Ver o dia no Kindle** [REQ]: depende do modelo e firmware do aparelho.
- Lista de compras da casa [REQ]: pode esperar.
- Exercícios da terapeuta [REQ, opcional].
- Notificações e lembretes por push [REQ nas pendências]: fora por enquanto (exigem servidor).
- Resumo semanal de prazos [NOVA, não decidida].
- Prazos da semana em calendário [NOVA, não decidida].
