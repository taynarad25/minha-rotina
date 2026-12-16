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

## Gerenciar áreas (E1-F3-H2, D24)

Telas já no artefato: Gerenciar áreas, Nova área (folha), Remover área (folha). Faltam no artefato: Renomear área, estados de erro e vazio, linha "Sem área" (ver "Ajustes ao artefato", no fim desta seção).

### Chegada
- Dois caminhos, ambos 1 toque a partir da aba Áreas ou da Dia: botão "Gerenciar" no cabeçalho da aba Áreas (secundário, 48px) e engrenagem do canto da tela Dia (D26, `aria-label="Gerenciar áreas"`). O ícone é uma engrenagem de verdade (8 dentes ao redor + círculo no centro, traço 2px, 24px; constante `ICONE_ENGRENAGEM` em `icone.js`), nunca um sol.
- Cabeçalho: "Voltar" (48px, volta à aba Áreas) e título 24px "Gerenciar áreas". Coluna de 720px centrada, sem rolagem lateral. Aba Áreas continua marcada.

### Tela Gerenciar áreas
- Uma linha por área, no cartão padrão (mín. 72px, barra lateral 6px na cor da área, ícone 24px, nome 18px/600). Ordem: a de criação.
- Em cada linha, dois botões secundários de 48px de altura (borda 2px #2F5D8A, texto 16px/700 #2F5D8A): "Renomear" e "Remover". Rótulos acessíveis com o nome: `aria-label="Renomear Casa"`, `aria-label="Remover Casa"`.
- Nome longo (até 60 letras) quebra em mais linhas, nunca é cortado nem some atrás dos botões. Em tela estreita (menos de 360px) os dois botões passam para uma linha própria, abaixo do nome, lado a lado.
- Última linha, sempre presente: "Sem área" (ícone losango, barra contínua cinza #52606D), sem botões, com texto de apoio 16px #52606D: "Guarda as tarefas sem área. Não pode ser renomeada nem removida." Só aparece se houver ao menos uma tarefa sem área; senão, a linha some (nada para guardar).
- Botão principal "Nova área" (azul, largura total, 48px) depois da lista.
- Teclado e foco: Tab percorre Renomear, Remover de cada linha, depois Nova área; Enter e Espaço ativam; anel de foco 3px #2F5D8A. A lista é uma `<ul>`.

### Nova área (folha)
- Abre por baixo, fundo escurecido, telas de trás inertes, Tab preso, Esc = Cancelar (mesma mecânica das outras folhas). `role="dialog"`, `aria-modal`, rotulada pelo título.
- Conteúdo, de cima para baixo: título 20px "Nova área"; campo "Nome" (rótulo 16px/600, input 48px, `maxlength` 60, placeholder "Ex.: Academia"); grupo "Cor" (5 quadrados de 48x48px); grupo "Ícone" (6 quadrados de 48x48px); botões "Cancelar" e "Salvar" lado a lado, 48px (no celular estreito, empilhados com Cancelar em cima).
- Cor: azul #2F5D8A, verde-azulado #1F6B6B, marrom #8A5A12, roxo #6B4A8C, vinho suave #8A3D5C. Escolhida = borda 4px escura + ✓ branco (nunca só a cor). Padrão: a primeira cor ainda não usada. Cada quadrado tem nome acessível ("Azul", "Verde-azulado", "Marrom", "Roxo", "Vinho") e `aria-pressed`; o grupo é `role="group"` rotulado "Cor".
- Ícone: livro, maleta, casinha, coração, estrela, folha. Escolhido = borda 3px azul. Nomes acessíveis "Livro", "Maleta", "Casa", "Coração", "Estrela", "Folha"; grupo rotulado "Ícone"; `aria-pressed`. Padrão: o primeiro.
- Teclado: Tab entra em cada opção, Enter ou Espaço escolhe (setas também podem mover dentro do grupo).
- Foco inicial: no campo Nome. Salvar: Enter no campo também salva.
- Salvar: o botão fica sempre ativo (botão cinza desativado não explica o motivo). Sem nome (vazio ou só espaços): mensagem fixa abaixo do campo, 16px, ícone ⚠ #8A5A12: "Escreva um nome para a área." e o foco volta ao campo. Nome igual a outra área (sem diferenciar maiúscula/minúscula) ou "Sem área": "Já existe uma área com esse nome." (`role="status"`).
- Sucesso: a folha fecha, a linha nova aparece no fim da lista, aviso neutro com ✓ "Área Academia criada." (`aria-live="polite"`, ~6 s, sem Desfazer, sem som). O foco vai ao botão "Renomear" da área nova.
- Cancelar, Esc ou toque fora: fecha sem mudar nada; o foco volta ao botão "Nova área".
- Erro ao guardar: mensagem fixa abaixo dos botões, ⚠ #8A5A12: "Não consegui guardar. Seus dados continuam como estavam. Tente de novo." A folha continua aberta.
- Toques: criar = 3 a partir da aba Áreas (Gerenciar, Nova área, Salvar) mais digitar o nome; cor e ícone são opcionais.

### Renomear área (mesma folha)
- Mesma folha, com título "Renomear área" e o campo Nome já preenchido (texto selecionado). Mostra também Cor e Ícone da área, com a escolha atual marcada (recomendado, ver pergunta à PO). Botão "Salvar" (rótulo igual; vale "Salvar" nos dois casos).
- Regras e erros iguais à Nova área; o nome atual da própria área não conta como repetido.
- Sucesso: aviso "Área renomeada para Moradia." (polite, ~6 s). Tarefas já criadas acompanham o novo nome, cor e ícone em todas as telas (Dia, Próximas, Feitas, Áreas). Foco volta ao "Renomear" daquela área.
- Toques: renomear = 3 (Gerenciar, Renomear da área, Salvar) mais digitar.

### Remover área
- Toque em "Remover" de uma área:
  - Área sem tarefas (nenhuma, nem feita): remove direto, sem folha. Aviso "Área Academia removida." (polite, ~6 s, sem Desfazer). A linha some; o foco vai ao "Renomear" da linha seguinte (ou ao botão "Nova área" se não houver). Toques: 2.
  - Área com tarefas: abre a folha de confirmação (mesma mecânica; `role="dialog"`, `aria-modal`; leitor lê título e texto; foco inicial em "Cancelar", o caminho seguro).
- Folha, textos exatos:
  - Título 20px: "Remover Casa?"
  - Texto 16px: "Casa tem 4 tarefas. O que você quer fazer com elas?" (singular: "Casa tem 1 tarefa. O que você quer fazer com ela?"). A conta inclui as já feitas; se houver feitas, acrescentar: "Contando as que já estão feitas."
  - Botão 1, principal azul, 48px: "Remover a área e manter as tarefas". Abaixo, 16px #52606D: "As tarefas ficam em Sem área e continuam aparecendo na tela do dia."
  - Botão 2, secundário (borda azul, fundo branco; NÃO vermelho), 48px: "Remover a área e apagar as tarefas". Abaixo, 16px #52606D, com ícone ⚠ #8A5A12: "As 4 tarefas serão apagadas. Não dá para desfazer."
  - Botão 3, neutro (borda #B9B0A2, texto #52606D), 48px: "Cancelar".
  - Os textos de apoio ficam ligados ao botão (`aria-describedby`); botões empilhados, largura total, 12px entre grupos.
- Esc ou toque fora = Cancelar: nada muda, foco volta ao "Remover" daquela área.
- Durante a gravação: os três botões desabilitados, o escolhido mostra "Removendo..." (sem animação obrigatória).
- Sucesso, manter: aviso "Área Casa removida. 4 tarefas ficaram em Sem área." (polite, ~6 s, sem Desfazer). Sucesso, apagar: "Área Casa removida e 4 tarefas apagadas." Sem tom de alerta nem vermelho. Foco como na área sem tarefas.
- Erro ao gravar: mensagem fixa dentro da folha, ⚠ #8A5A12, `role="status"`: "Não consegui remover. Seus dados continuam como estavam. Tente de novo." A folha continua aberta.
- Toques: remover mantendo tarefas = 4 (Gerenciar, Remover, Remover e manter); apagando = 4; sem tarefas = 2.
- Rotinas (E4, D39): quando existirem, o texto da folha passa a falar também das rotinas ("Casa tem 4 tarefas e 2 rotinas"). Não desenhar agora.

### Estados vazios e erros da lista
- Nenhuma área (todas removidas): na Gerenciar, no lugar da lista, texto 18px #52606D "Nenhuma área ainda." e 16px "Crie uma para organizar suas tarefas." com o botão "Nova área". Na aba Áreas, o mesmo texto; se houver tarefas sem área, aparece só o cartão "Sem área".
- Dados quebrados no aparelho (área sem nome ou com ícone desconhecido): nunca derrubam a tela; mostra "Sem área" como nome e o ícone losango, e a linha continua com Remover.
- Tela Dia e demais telas: tarefa sem área mostra a etiqueta "SEM ÁREA" com losango e cinza, como já faz o código.

### Ajustes ao artefato e ao código (apontados, nada alterado)
1. Renomear abre hoje a folha "Nova área" com campo vazio. Falta o quadro "Renomear área" (título, nome preenchido, escolhas atuais marcadas).
2. Falta a linha "Sem área" na Gerenciar (critério da história: grupo sempre com nome e ícone próprios, não removível).
3. "Salvar" aparece cinza e desativado com a frase "Salvar fica ativo quando o nome for preenchido". Trocar por botão azul sempre ativo e mensagem ao tocar sem nome (acima). Tirar a frase de apoio, que não é texto de tela.
4. Cores do artefato: o verde #3B6B4F é a cor de "Feito" e o cinza #52606D é a de "Sem área"; confundem o significado. Trocar por roxo #6B4A8C e vinho suave #8A3D5C. Nenhuma cor tem nome no quadro; acrescentar nomes acessíveis.
5. Os quadros de cor e ícone no artefato são `div` sem foco; devem ser botões (ou radio) com `aria-pressed`.
6. Texto de remover: o artefato não menciona tarefas já feitas nem o singular; usar as regras acima. Falta o quadro de área sem tarefas (remove direto, só aviso).
7. Código: hoje a cor da área vem do NOME (`CORES_AREA` em `dia.js`: faculdade, trabalho, casa; qualquer outra vira cinza) e só existem os ícones livro, maleta, casinha e losango. Para Cor e Ícone escolhidos valerem, a área precisa guardar `cor` (campo novo opcional, também em `validar-copia.js`, sem subir a versão da cópia) e os ícones coração, estrela e folha precisam ser desenhados em `areas-visual.js`. Sem isso, renomear "Casa" faria a área perder a cor. Esse ponto é do `arquiteto` e do `frontend`.
8. Tela Áreas (`areas.js`) ainda é "Em construção"; a lista de áreas com pendentes (como no artefato) vem na E1-F3-H1. A Gerenciar pode ser entregue antes, acessada pela engrenagem do Dia.
9. Este guia (tabela "Áreas") lista "Rotina" como área, mas a D11 define só Faculdade, Trabalho e Casa. Tratar "Rotina" como área só se a PO pedir; não criar por padrão.

### Pergunta para a PO (negócio)
Ao renomear uma área, ela também pode mudar a cor e o ícone?
- A: só o nome. Mais simples; cor e ícone ficam como foram escolhidos ao criar.
- B (recomendada): nome, cor e ícone na mesma folha. Pouco custo a mais, é a mesma tela de criar, e a área pode ser "refeita" sem remover e perder o vínculo com as tarefas.
- C: criar sempre só com nome e deixar cor e ícone automáticos. Menos telas, porém tira a escolha que o título da história promete ("escolher").
Recomendação: B.

## Aba Áreas e tela de uma área (E1-F3-H1, D23, D41)

Só leitura nesta entrega (opção A da PO, se confirmada): nada de marcar, editar ou apagar nessas telas. Componentes novos: nenhum. Só duas variantes de peças que já existem (ver "Reaproveita").

### Reaproveita
- Linha de área = cartão `.linha-area` / `.identidade-area` da Gerenciar (barra 6px na cor da área, ícone 24px, nome 18px/600, cartão mín. 72px). Variante: o cartão inteiro é um botão (toque em qualquer ponto), com a contagem e uma seta.
- Subtela = `.botao-voltar` + `h1` com foco por código (como Próximas e Gerenciar).
- Cartão de tarefa = `criarCartao` do Dia/Próximas, sem a caixa de marcar e sem título tocável (variante "só leitura"). Feitas = cartão do histórico (✓, título riscado, #F1F4F0).
- Botão-linha "Ver todas as tarefas feitas" = o "Ver tarefas feitas" da tela Dia (48px, largura total).

### 1. Aba Áreas
- Cabeçalho: título 24px "Áreas" e, à direita, botão secundário "Gerenciar" (48px, como hoje). Sem frase de apoio quando há linhas.
- Lista (`<ul>`, 12px entre cartões, margem lateral 16px, coluna de 720px): uma linha por área, na ordem de criação; "Sem área" por último.
- Linha da área (de cima para baixo e da esquerda para a direita): ícone 24px na cor da área; nome 18px/600 #1F2933 (quebra em linhas, nunca corta); abaixo do nome a contagem em 16px #52606D: "3 pendentes", "1 pendente" ou "Nada pendente" (sem zero, sem número em destaque, sem cor de alerta). Seta "›" 24px #52606D à direita (traço 2px, ícone, não é texto) mostra que abre. Altura mínima 72px, o cartão todo é o alvo (maior que 48px).
- Contagem conta só pendentes (feitas não entram). Atrasadas contam como pendentes, sem destaque aqui (nada de "2 atrasadas": evita culpa).
- Linha "Sem área": losango, barra #52606D, mesma estrutura e contagem. Só existe se houver tarefa sem área (pendente ou feita). Se só tiver feitas, mostra "Nada pendente".
- Estados: pressionado = fundo #F1EEE8; foco = anel 3px #2F5D8A; sem estado "desativado".
- Nenhuma área criada: no lugar da lista, texto 18px #52606D "Nenhuma área ainda." e 16px "Crie uma para organizar suas tarefas." O botão "Gerenciar" do topo é o caminho (sem botão novo). Se houver tarefas sem área, aparece só o cartão "Sem área" abaixo desse texto.
- Leitor de tela: cada linha é um botão com nome "Casa, 3 pendentes" (rótulo fixo montado com o nome e a contagem); a lista é anunciada como lista.
- Foco: ao voltar da tela da área, o foco vai à linha de onde saiu.

### 2. Tela de uma área
- Cabeçalho: "Voltar" (48px, `aria-label="Voltar para Áreas"`, a aba Áreas continua marcada) e título 24px com o nome da área, precedido do ícone 24px na cor dela. Nome longo (60 letras) quebra em linhas. O foco inicial vai ao título. Sem linha de apoio. Coluna de 720px, sem rolagem lateral.
- Bloco "Pendentes" (título 20px), só se houver pendentes. Ordem: atrasadas primeiro, depois da data mais próxima para a mais distante; no mesmo dia, a ordem de criação. Uma lista só (sem sub-bloco "Atrasadas"): o aviso mora no cartão.
- Cartão pendente (só leitura): barra 6px na cor da área, etiqueta de área 14px caixa alta com ícone, título 18px, data por extenso 16px #52606D. Sem caixa redonda e sem seta, para não parecer que dá para tocar (o cursor não vira mão). Atrasada: linha "Atrasada" em #8A5A12 (marrom) com ícone de relógio, na frente da data, como no Dia; nunca vermelho. O contraste de #8A5A12 sobre branco é de uns 5,9:1, ok.
- Bloco "Feitas" (título 20px), depois das pendentes, só se houver feitas: da mais recente para a mais antiga, no máximo 10. Cartão no estado feito do guia (✓ marcado desenhado, não é botão; título riscado; fundo #F1F4F0), com a data da tarefa e "Feita às 14:32" quando houver hora (sem a linha se não houver).
- Se houver mais de 10 feitas: abaixo do bloco, botão-linha "Ver todas as tarefas feitas" (48px, largura total, seta ›). Abre o histórico geral já existente (todas as áreas; não filtra por área). Quem voltar de lá cai de novo na tela da área. É a limitação desta primeira versão e vale dizer isso no aceite.
- Leitor de tela: cada cartão é um item de lista com o estado dito no texto, não só no visual: "Pendente: Entregar relatório, atrasada, 12 de dezembro" e "Feita: Ler capítulo 3, às 14:32". Os dois blocos são grupos rotulados pelo título.
- Estados vazios (texto 18px #52606D, mais dica 16px; ícone neutro opcional 24px; nada de ilustração, sem cor forte):
  - Sem pendentes, com feitas: "Nada pendente nesta área." e, abaixo, o bloco "Feitas". Não aparece o título "Pendentes".
  - Sem nenhuma tarefa (nem feita): "Nenhuma tarefa nesta área ainda." e a dica "Crie uma na aba Nova." (texto, sem botão novo).
  - Área removida ou com dados quebrados: some da lista; as tarefas dela aparecem em "Sem área" (nome e losango). A tela de "Sem área" é igual às outras, com título "Sem área".
- Erro de leitura: mensagem fixa 16px, ícone ⚠ #8A5A12, `role="alert"`: "Não foi possível ler as tarefas neste aparelho." (mesma frase das Próximas).
- Toques: ver as tarefas de uma área = 2 (aba Áreas, a linha da área). Voltar = 1 (botão, aba Áreas ou "voltar" do aparelho).

### Tokens e acessibilidade (resumo)
- Cores: só as do guia. Atrasada #8A5A12; contagem e dicas #52606D; fundo feito #F1F4F0; foco #2F5D8A. Nunca vermelho. Estado nunca só pela cor: atrasada tem ícone e texto; feita tem ✓ e risco.
- Textos mínimos de 16px (etiqueta de área 14px com ícone, como no guia). Alvos tocáveis de 48px ou mais: linhas, Voltar, Gerenciar e "Ver todas as tarefas feitas".
- Para o artefato, desenhar 6 quadros: (1) Áreas com 3 áreas e "Sem área"; (2) Áreas sem nenhuma área; (3) área com atrasada e futuras mais Feitas com "Ver todas..."; (4) área "Nada pendente" com Feitas; (5) área sem tarefas; (6) o cartão pendente e o feito lado a lado, mostrando que não têm caixa tocável. Para o notebook, a mesma coluna de 720px centrada.
- E-ink futuro: a contagem e "Atrasada" já são texto; nada depende de cor.

## Convite para instalar o app (E1-F4-H2, D42)

Faixa fixa logo acima da barra de abas, em todas as abas e só no navegador (nunca com o app já instalado). Não é aviso que bloqueia: a tela de trás continua rolando e tocável. Duas variantes, nunca juntas.

### Peças e medidas
- Posição: `position: fixed`, `bottom: calc(56px + env(safe-area-inset-bottom))`, largura total; o fundo vai de ponta a ponta e o conteúdo fica na coluna de 720px centrada (mesma conta de margem do `.aviso-curto`), padding lateral 16px, sem rolagem lateral.
- Estrutura (empilhada, igual nas duas variantes): texto em cima, linha de botões embaixo. Padding vertical 12px; 8px entre texto e botões.
- Altura: não é fixa, o texto pode ter 1 ou 2 linhas. Referência a 360px de largura: Android 2 linhas de texto (48px) + 8 + botões 48 + 24 de padding = 128px; iPhone 3 linhas (72px) + 8 + 48 + 24 = 152px. Em 400px ou mais, o texto do Android cabe em 1 linha (104px). Máximo esperado: 160px.
- Cores (tokens): fundo #E8EEF4 (azul bem claro, novo token "convite"); borda de cima 2px #2F5D8A; texto #1F2933 (contraste uns 12:1). Sem ícone decorativo, sem animação de entrada.
- Tipografia: texto 16px / linha 24px, peso normal; botões 16px, negrito.
- Botões (todos com altura 48px, largura mínima 48px, cantos 12px, 8px entre eles):
  - "Instalar" (só Android): principal, fundo #2F5D8A, texto branco. Pressionado: #244A6E.
  - "Agora não" (nas duas variantes): secundário, fundo branco, borda 2px #2F5D8A, texto #2F5D8A. Pressionado: fundo #D6E0EA.
  - Android: dois botões de largura igual, lado a lado ("Instalar" à esquerda). iPhone: um botão só, alinhado à direita, largura mínima 120px.
- Foco: anel de 3px #1F2933 com 2px de afastamento (como as abas e os outros botões; o azul sumiria no fundo azul claro).
- Nunca vermelho, sem contador, sem "você ainda não instalou".

### Textos
- Android (Chrome, Samsung Internet): "Instale o app para abrir a rotina com um toque." Botões "Instalar" e "Agora não".
- iPhone (Safari): "No iPhone: toque em Compartilhar e depois em Adicionar à Tela de Início." Botão "Agora não". Sem botão "Instalar" (o Safari não oferece). Dica só em texto; não desenhar o ícone de Compartilhar (some do rótulo falado e pode ficar diferente do real).

### Comportamento
- Toques: instalar = 1 no "Instalar" mais a confirmação do próprio navegador; dispensar = 1. "Agora não" some a faixa e não volta (guardado só no aparelho). Instalou (aceitou ou o app avisou que foi instalado): a faixa some na hora, sem recarregar e sem mensagem de comemoração.
- Se ela recusar na janela do navegador: a faixa some (conta como "Agora não").
- Não empurra nem cobre o conteúdo: enquanto a faixa existe, o `body` soma a altura dela ao espaço de baixo (`padding-bottom`), então o último cartão e o botão "Baixar cópia dos meus dados" aparecem inteiros ao rolar até o fim. A altura real é medida pelo código e passada como variável CSS `--altura-convite` (via `style.setProperty`, que a CSP aceita; nada de atributo `style` no HTML).
- Outros elementos fixos sobem junto: o botão Salvar da aba Nova (`.barra-salvar`) e o aviso curto ("Feita. Desfazer") somam `var(--altura-convite, 0px)` ao seu `bottom`, para não ficarem atrás da faixa. A faixa fica abaixo das folhas (cobertas pelo fundo escurecido, inertes como as abas).
- Recomendado: enquanto um campo de texto tem foco (teclado aberto, aba Nova e folhas), a faixa fica escondida e volta ao sair do campo; com Salvar e abas, a faixa deixaria pouco espaço visível em tela pequena.
- Não aparece em: app aberto como instalado, notebook sem suporte de instalação, navegador sem o evento (que não seja iPhone).

### Acessibilidade
- Contêiner `<section role="region" aria-label="Instalar o app">`. Sem `role="alert"`, sem `aria-live`, sem `aria-modal`, sem `autofocus`: aparece em silêncio e nunca rouba o foco.
- Ordem no DOM: depois das telas, antes do aviso curto e da barra de abas (Tab chega nela depois do conteúdo).
- Rótulos: "Instalar" com `aria-label="Instalar o app"`; "Agora não" com `aria-label="Agora não mostrar este convite"` (os dois contêm o texto visível). Textos via `textContent`.
- Enter e Espaço ativam. Ao tocar "Agora não" ou ao instalar, a faixa sai do DOM e o foco vai para a aba atual (a que tem `aria-current="page"`), para o teclado não se perder. Se o foco não estava na faixa, não mexe no foco.
- Informação nunca só por cor: tudo é texto e botões com rótulo.
- E-ink e versão leve: não aparece.

### Quadros para o artefato
1. Dia com o convite do Android (360px): lista até o fim visível acima da faixa, faixa de 2 linhas, "Instalar" e "Agora não".
2. Dia com a dica do iPhone (360px): faixa de 3 linhas e "Agora não".
3. Faixa do Android em tela larga (notebook ou 400px): texto em 1 linha, coluna de 720px.
4. Estados do botão: normal, pressionado e com foco, para "Instalar" e "Agora não".
5. Aba Nova com a faixa: Salvar fica logo acima da faixa; mais a versão com teclado aberto (faixa escondida).
6. Fim da lista na aba Dia rolada até o fim: "Baixar cópia..." inteiro acima da faixa (mostra o espaço extra).
7. Depois de "Agora não" ou de instalar: a tela Dia sem faixa, abas no lugar.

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
| Ver tarefas de uma área | 2 (aba Áreas, escolher a área); só leitura nesta entrega |
| Criar ou renomear uma área | 3 (Gerenciar, Nova área ou Renomear, Salvar), mais digitar o nome |
| Remover área com tarefas | 4 (Gerenciar, Remover, escolher manter ou apagar); sem tarefas, 2 |
| Instalar o app pelo convite | 1 (botão "Instalar") mais a confirmação do navegador; "Agora não" = 1 |
| Abrir a terapia | 1 (aba Terapia; PIN depois) |

## Versão e-ink (futura)

Preto e branco, texto de 20px ou mais, sem animação. A área se distingue por etiqueta, ícone e padrão da barra (contínua ou pontilhada), nunca por cor.
