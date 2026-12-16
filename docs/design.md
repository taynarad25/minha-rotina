# Guia de estilo

O artefato Design é o padrão visual de todas as telas (D7, D23): https://claude.ai/artifact/ExJuG9Dpo9kGVsHq3RbV4u
Telas já no artefato: Dia (com "X de Y feitas"), Áreas, área, gerenciar áreas (nova e remover), Nova (tarefa e rotina), editar e apagar tarefa, Terapia ("em breve"). A tela completa de terapia entra antes da E2.
Celular primeiro, notebook depois. Tom calmo: sem vermelho, sem contadores que gerem culpa.

## Cores

| Uso | Valor |
|---|---|
| Fundo da página | #FAF7F2 |
| Cartão | #FFFFFF, borda 1px #D9D2C7 |
| Texto | #1F2933 |
| Texto secundário | #52606D |
| Ação principal (botão, texto branco) | #2F5D8A |
| Feito | #3B6B4F, cartão #F1F4F0 |

## Áreas

A cor só reforça. Cada área sempre tem etiqueta de texto + ícone + barra lateral.

| Área | Cor | Ícone |
|---|---|---|
| Faculdade | #2F5D8A | livro |
| Trabalho | #1F6B6B | maleta |
| Casa | #8A5A12 | casinha |
| Rotina | #6B4A8C | seta circular |

## Tipografia

- Fonte: `system-ui`.
- Títulos: 24 / 20 / 18px.
- Texto e observações: mínimo 16px. Exceções: etiqueta de área e rótulo das abas, 14px (como no protótipo aprovado), sempre acompanhados de ícone.
- Etiqueta de área: 14px, caixa alta, negrito.

## Espaçamento e tamanhos

- Cartão: altura mínima 72px, padding 16px, cantos 12px.
- Espaço entre cartões: 12px. Margem lateral da tela: 16px.
- Alvos de toque: mínimo 48x48px.
- Barra lateral do cartão: 6px, contínua nas tarefas e pontilhada nas rotinas.

## Componentes

- Estado feito: caixa com ✓, título riscado, cartão mais claro (#F1F4F0). Nunca só a cor.
- Botão principal: fundo #2F5D8A, texto branco, mínimo 48px de altura.
- Rotinas têm o botão "Fui" (em vez da caixa de marcar).
- Abas fixas embaixo, 56px de altura: Dia, Áreas, Terapia, Nova.

## Próximas: marcar e editar (E1-F1-H5)

- O cartão das Próximas é o mesmo da tela Dia: caixa redonda de 48x48px à esquerda e título tocável (abre a folha de edição existente).
- Ao marcar, o cartão some e aparece o aviso "Feita. Desfazer" por alguns segundos, com botão de 48px, texto 16px e `aria-live="polite"`. Sem som e sem cor de alerta.
- Ao marcar a última, a lista mostra "Nenhuma tarefa futura" (mesmo estado vazio).
- Foco: após marcar, o foco vai ao próximo cartão (ou ao botão Desfazer se for o único); Enter e Espaço marcam e abrem como na tela Dia.

## Feitas hoje (E1-F1-H6, D28, D29)

- Bloco no fim da tela Dia: depois de Amanhã, antes de "Ver próximas tarefas". Título 20px "Feitas hoje", como os outros blocos. Só aparece se houver feita hoje (sem mensagem de vazio).
- Cartão = o da tela Dia no estado feito (caixa ✓ marcada de 48x48px, título riscado, fundo #F1F4F0, etiqueta/ícone/barra da área). Linha extra em 16px, #52606D: "Feita às 14:32" (hora local). Ordem: mais recente primeiro.
- Marcar (em Atrasadas, Hoje ou Amanhã): o cartão sai do bloco de origem e entra no topo de Feitas hoje; aviso "Feita. Desfazer" (igual às Próximas, `aria-live="polite"`). Hoje mostra só o que falta.
- Desmarcar em Feitas hoje: o cartão volta ao bloco de origem pela data; aviso "Desmarcada. Desfazer". Sem editar/apagar neste bloco (D29); tocar no título não abre nada.
- Foco: após marcar ou desmarcar, vai ao próximo cartão do mesmo bloco, ou ao botão Desfazer se não houver. Enter/Espaço marcam. Leitor de tela: bloco é um grupo com o título; cada caixa diz "Feita: [título], às 14:32" (rótulo fixo; só o estado alternado muda).

## Tarefas feitas, histórico (E1-F1-H7, D28, D29, D30)

- Chegada: botão-linha "Ver tarefas feitas" na tela Dia, logo abaixo de "Ver próximas tarefas" (mesmo estilo, 48px, uma linha cada). 1 toque. Cabeçalho com "Voltar" e título "Tarefas feitas", igual à tela Próximas.
- Grupos por dia, título 20px: "Hoje", "Ontem", "Segunda-feira, 14 de dezembro" (com " de 2025" se o ano não for o atual). Mais recente primeiro. Último grupo: "Sem data de conclusão", ordenado pela data da tarefa.
- Cartão = o de Feitas hoje (caixa ✓ marcada 48x48px, título riscado, #F1F4F0), com a data da tarefa e, nos grupos com data, "Feita às 14:32". Sem hora no grupo "Sem data de conclusão". Sem editar/apagar (D29).
- Desmarcar: o cartão some, aviso "Desmarcada. Desfazer" (`aria-live="polite"`). Vazio: "Nenhuma tarefa feita ainda."
- "Mostrar mais": botão de largura total, 48px, no fim da lista, só se houver mais de 30 grupos; soma 30. O foco vai ao primeiro cartão novo.
- Largura: coluna única de 720px centrada, no celular e no notebook (PR 27). Sem rolagem lateral.

## Baixar cópia dos dados (E1-F2-H5, D22)

- Onde (recomendado): bloco "Meus dados" no fim da tela Dia, junto do aviso "Seus dados ficam só neste aparelho...", logo abaixo dele (o aviso explica o risco e o botão é a saída). Alternativa: no fim de Gerenciar áreas (2 toques, mais escondido).
- Bloco: título 20px "Meus dados", aviso existente, texto de apoio 16px #52606D "Ele traz suas tarefas, rotinas e áreas. O arquivo fica sem proteção no seu aparelho: guarde em lugar seguro e apague se não precisar mais.", botão secundário.
- Botão: largura total, 48px, texto 16px "Baixar cópia dos meus dados", ícone de seta para baixo, fundo branco, borda 2px #2F5D8A, texto #2F5D8A (secundário, para não competir com as tarefas). Sem confirmação antes: 1 toque.
- Sucesso: aviso "Cópia baixada. Procure o arquivo na pasta Downloads. Ele não tem proteção: apague quando não precisar mais." (`aria-live="polite"`, ~6 s, sem Desfazer, sem som, cor neutra com ✓). No celular o arquivo vai para Downloads.
- Erro: mensagem fixa abaixo do botão, 16px, ícone ⚠ em #8A5A12 (nunca vermelho): "Não consegui baixar. Seu navegador pode ter bloqueado o download. Tente de novo ou permita downloads para este site." (`role="status"`). O botão continua ativo.
- Foco e leitor de tela: o foco fica no botão depois de baixar; Enter e Espaço ativam; anel de foco 3px visível. Rótulo fixo "Baixar cópia dos meus dados"; o aviso é lido pela região polite. Nome do arquivo sugerido: `minha-rotina-AAAA-MM-DD.json`.
- Largura: coluna de 720px centrada; botão ocupa a coluna, sem rolagem lateral.

## Restaurar cópia dos dados (D22, continuação do Baixar)

- Onde: no bloco "Meus dados", logo abaixo de "Baixar cópia dos meus dados", com 12px de espaço entre os dois. Texto de apoio 16px #52606D acima dos botões passa a dizer, no fim: "Para trazer uma cópia de volta, use Restaurar cópia."
- Botão: igual ao Baixar (secundário, largura total, 48px, texto 16px, fundo branco, borda 2px #2F5D8A, texto #2F5D8A), rótulo "Restaurar cópia", ícone de seta para cima. O Baixar fica primeiro e o Restaurar depois (o mais usado vem antes).
- Passo 1, escolher: 1 toque abre o seletor de arquivos do aparelho (só .json). Se a usuária fechar o seletor sem escolher, nada acontece e o foco continua no botão.
- Passo 2, confirmar (folha de confirmação já existente, a mesma mecânica de apagar tarefa: fundo escurecido, telas de trás inertes, Tab preso, Esc = Cancelar):
  - Título 20px: "Restaurar esta cópia?"
  - Resumo 16px, em destaque (fundo #F1F4F0, 12px de margem interna): "Cópia de 16 de dezembro: 42 tarefas, 3 rotinas e 3 áreas." (data do arquivo; singular quando for 1: "1 tarefa"; zero aparece como "0 rotinas"). Sem data no arquivo: "Cópia sem data: ...".
  - Aviso 16px, ícone ⚠ em #8A5A12 (nunca vermelho), texto: "Isso substitui o que está neste aparelho agora. O que você tem aqui e não está nesta cópia será perdido. Se tiver dúvida, baixe uma cópia atual antes."
  - Dois botões de 48px lado a lado (no celular estreito, empilhados, Cancelar em cima): "Cancelar" (secundário, o seguro, recebe o foco inicial) e "Substituir meus dados" (primário azul #2F5D8A, texto branco; não é vermelho: a ação é pedida pela usuária, só precisa de atenção). O texto do botão repete a consequência, não usar só "Sim" ou "OK".
  - Esc ou toque fora: cancela, sem mudar nada, o foco volta ao botão "Restaurar cópia".
- Durante a troca: o botão "Substituir meus dados" fica desabilitado e mostra "Restaurando..." (sem animação obrigatória); Cancelar fica desabilitado.
- Sucesso: a folha fecha, todas as telas já aparecem atualizadas (Dia, Próximas, Feitas, Áreas) e um aviso neutro com ✓: "Cópia restaurada." (`aria-live="polite"`, ~6 s, sem Desfazer, sem som). Sem confete nem comemoração. O foco volta ao botão "Restaurar cópia".
- Erro (arquivo não restaurado, nada muda; mensagem fixa abaixo dos botões, 16px, ícone ⚠ #8A5A12, `role="status"`, botão continua ativo para tentar de novo). Sempre dizer que os dados atuais ficaram como estavam e o que fazer:
  - Arquivo inválido ou que não é uma cópia: "Não consegui ler este arquivo. Seus dados continuam como estavam. Escolha um arquivo baixado por este app (nome minha-rotina-...json)."
  - Cópia de versão mais nova: "Esta cópia vem de uma versão mais nova do app. Seus dados continuam como estavam. Atualize o app (feche e abra de novo) e tente outra vez."
  - Arquivo vazio ou sem nada para restaurar (0 tarefas, 0 rotinas e 0 áreas): "Esta cópia está vazia, então não troquei nada. Seus dados continuam como estavam. Escolha outra cópia."
  - Falha ao gravar no aparelho (por exemplo, sem espaço): "Não consegui guardar a cópia. Seus dados continuam como estavam. Libere espaço no aparelho e tente de novo."
  - Esses erros aparecem sem abrir a folha de confirmação (o arquivo é conferido antes do passo 2).
- Foco e leitor de tela: botão com rótulo fixo "Restaurar cópia". A folha tem `role="dialog"`, `aria-modal`, rotulada pelo título; ao abrir, o leitor lê título, resumo e aviso (o aviso fica dentro da descrição da folha, `aria-describedby`) e o foco vai a "Cancelar". Enter e Espaço ativam; anel de foco 3px visível. Sucesso e erro lidos pela região polite. O input de arquivo fica escondido, acionado pelo botão (não aparece na ordem de Tab).
- Toques: restaurar = 3 (Restaurar cópia, escolher arquivo, Substituir meus dados), sem contar a rolagem.
- Largura: coluna de 720px; botões e folha ocupam a coluna (folha no máximo 720px, rodapé no celular), sem rolagem lateral.
- Decisão de negócio pendente (D22): o que a restauração faz com o que já está no aparelho.
  - Opção A (recomendada): substituir tudo pelo conteúdo da cópia. Simples de entender, bom para "apaguei o navegador" e para passar do computador para o celular (a cópia mais recente vale). Cuidado: ao usar dois aparelhos, o que foi feito só em um deles e não está na cópia se perde, por isso o aviso e a dica de baixar antes.
  - Opção B: juntar a cópia com o que já está aqui (mantém o mais recente de cada item). Protege contra perda, mas é mais difícil de explicar e pode trazer de volta tarefas que a usuária apagou.
  - Recomendação: A, com o aviso acima. Limitação que segue valendo (tom honesto, sem prometer): sem nuvem, os dois aparelhos só ficam iguais baixando e restaurando à mão; a sincronização automática é da etapa com Firebase.

## Tom

- Texto acolhedor e curto. Atrasos aparecem como informação neutra, sem vermelho, sem "você falhou".
- Sem sequências, pontos ou contadores de culpa. Terapia: calma, sem pressão, sem cores fortes.

## Fluxo da tela do dia (em texto)

O app abre direto na aba Dia. Ordem na tela: cabeçalho com a data, tarefas e rotinas de hoje, depois as de amanhã.

| Ação | Toques |
|---|---|
| Ver o que vence hoje | 0 (já é a tela inicial) |
| Marcar tarefa como feita | 1 (caixa do cartão) |
| Marcar rotina com "Fui" | 1 |
| Desfazer o feito | 1 |
| Ver o que já fiz hoje | 0 (bloco "Feitas hoje", rolar) |
| Ver tudo o que já fiz | 1 (botão "Ver tarefas feitas") |
| Baixar cópia dos dados | 1 (botão no fim da tela Dia, após rolar) |
| Restaurar cópia dos dados | 3 (Restaurar cópia, escolher o arquivo, Substituir meus dados) |
| Criar tarefa (aba Nova, título, salvar) | 3 |
| Ver tarefas de uma área | 2 (aba Áreas, escolher a área) |
| Abrir a terapia | 1 (aba Terapia; PIN depois) |

## Versão e-ink (futura)

Preto e branco, texto de 20px ou mais, sem animação. A área se distingue por etiqueta, ícone e padrão da barra (contínua ou pontilhada), nunca por cor.
