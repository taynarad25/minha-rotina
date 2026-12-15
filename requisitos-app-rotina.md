# App de Rotina Pessoal: Requisitos

Versão 2. Rascunho baseado na conversa. Tudo aqui pode mudar.

## 1. Objetivo

Um único app, acessível de qualquer lugar, para organizar o dia a dia: faculdade, trabalho, casa, rotinas fixas e registro para a terapia. Também serve como projeto de estudo de desenvolvimento de software.

## 2. Princípios

- **Simples primeiro**: poucas telas, poucos toques.
- **Acessível de qualquer lugar**: navegador no celular e no notebook, sem instalar nada.
- **Custo zero**: só serviços gratuitos; domínio próprio é opcional (~R$ 40/ano).
- **Sem servidor próprio**: só serviços gerenciados. Nada de máquina virtual para administrar.
- **Privacidade**: os dados são só meus.
- **Leve para e-ink**: a tela do dia deve funcionar bem num Kindle (só leitura, sem animação).

## 3. Funcionalidades

### 3.1 Tela do dia (principal)
- Mostra o que vence hoje e amanhã, de todas as áreas juntas.
- Mostra rotinas fixas do dia (ex.: visita à vovó a cada 15 dias).
- Versão simplificada, só de leitura, para o navegador do Kindle.

### 3.2 Áreas
- Faculdade: tarefas, provas e entregas, com data.
- Trabalho: pendências da semana.
- Casa: tarefas e lista de compras.
- Rotinas: eventos recorrentes, com lista própria (o que levar, o que perguntar).
- Terapia: veja abaixo.

Os exemplos são ilustrativos; as áreas devem ser configuráveis.

### 3.3 Tarefas (comum a todas as áreas)
- Título, área, data, status (a fazer / feito) e observação opcional.
- Recorrência (diária, semanal, a cada N dias).

### 3.4 Terapia
- Registro rápido do dia: como me senti, o que aconteceu, o que quero levar para a sessão.
- Humor do dia: nota de 1 a 5 e uma frase.
- Pauta da sessão: lista preenchida durante a semana.
- Exercícios passados pela terapeuta (opcional).
- Revisão da semana, em modo leitura.
- Área separada, com PIN extra e criptografia no aparelho antes de enviar ao banco.
- Aviso na tela: se esquecer o PIN, não há como recuperar o conteúdo.

## 4. Acesso e segurança

- Login com a conta Google (sem criar nem guardar senha própria).
- Verificação em duas etapas ativada na conta Google.
- Regras de acesso no banco: cada usuário só lê e escreve os próprios dados. Nunca deixar o "modo de teste" aberto.
- Nenhuma chave de administrador, token ou senha no código; usar variáveis de ambiente.
- Não usar a conta pessoal em notebook da empresa.
- Em aparelho de outra pessoa: aba anônima e sair da conta ao terminar.
- Não guardar dados de terceiros (documentos, dados bancários ou de cartão).
- Criptografia em trânsito e em repouso (já vem por padrão no Firebase).

## 5. Proposta técnica (a confirmar)

- Site responsivo, instalável como PWA.
- Hospedagem estática gratuita: Cloudflare Pages (alternativas: Vercel, Netlify).
- Login e banco: Firebase (plano Spark), que não pausa por inatividade. Alternativa: Supabase (confira a regra de pausa do plano gratuito).
- Evitar serviços gratuitos de servidor que "dormem" (ex.: Render) e VMs (ex.: Oracle Cloud), por instabilidade.
- Início simples: HTML, CSS e JavaScript (ou React, se eu quiser aprender).

## 6. Etapas sugeridas

Ordem definida pela usuária (ver `docs/roadmap.md` e `docs/decisoes.md`):

1. **Protótipo**: áreas, tarefas e tela do dia, dados só no navegador. Inclui instalar na tela inicial e o progresso do dia ("X de Y feitas").
2. **Terapia no aparelho**: registro, humor, pauta, PIN e criptografia, com aviso de que os dados podem ser perdidos se o navegador for limpo. Precisa de validação do arquiteto e do seguranca.
3. **Login e sincronização**: Google + Firebase, com regras de acesso.
4. **Recorrência** e rotinas fixas.
5. **Versão para Kindle**: página só de leitura (e depois um app de KUAL, se fizer sentido). Funcionar offline e lista de compras também ficam para depois.

Notificações e lembretes push estão fora por enquanto. O protótipo da tela do dia (artefato Design) é o padrão visual.

## 7. Pendências e dúvidas

- Modelo e versão de firmware do Kindle (define se o jailbreak é possível e por qual método). Não deixar o aparelho atualizar antes de descobrir.
- Qual área é prioridade no início?
- Notificações ou lembretes: decidido, ficam fora por enquanto (exigem servidor).
- Funcionar offline: pode esperar.
- Tempo disponível (decidido, D17): 5h por dia ou mais nos próximos 10 dias (férias); fora das férias, no máximo 2h por dia.
- Combinar com a terapeuta o formato do registro.

## 8. Fora do escopo (por enquanto)

- Jogos.
- Escrita direta no Kindle (por causa do toque fantasma).
- Compartilhar dados com outras pessoas.
- Servidor próprio.
