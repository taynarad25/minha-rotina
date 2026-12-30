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

## Criar o PIN da terapia e anotar o código (E2-F2-H1, D16, D45, D46, exigências 9 e 10)

Tom: calmo, passo a passo, sem pressa e sem susto. Nada de vermelho, contador de tentativas ou caveira/cadeado dramático. Nunca escrever "inviolável", "ninguém acessa", "criptografia forte" nem "100% seguro". Cores: só os tokens do guia (azul #2F5D8A para ação, #E8EEF4 como fundo de destaque do convite, ⚠ #8A5A12 para atenção, #F1F4F0 para "pronto"). Não usar roxo (é cor de área). Coluna de 720px, cabeçalho "Voltar" 48px + título 24px, botão principal largura total 48px+ no fim da coluna (no celular, sempre visível sem rolar quando couber). Passos 2 a 4, 7 e 8 mantêm a barra de abas; o passo 6 (código) usa tela cheia.

### Componentes novos
- **Campo de PIN**: UM campo só (não 6 caixas: 6 caixas atrapalham colar, leitor de tela e teclado). Altura 56px, largura total até 320px, texto 24px, `letter-spacing` 0.4em, máscara de pontos (`type="password"`), `inputmode="numeric"`, `pattern="[0-9]*"`, `maxlength="6"`, `autocomplete="off"`, `autocorrect="off"`, `spellcheck="false"`, sem `<form>` com envio (Enter no campo faz o mesmo que o botão). Rótulo real acima, 16px/600. Borda 2px #52606D; foco = anel 3px #2F5D8A; erro = borda 2px #8A5A12 mais ícone ⚠ e texto (nunca só a cor). Acima do campo, 6 marcas de progresso (o, ponto cheio) só decorativas, `aria-hidden`, e abaixo uma linha 16px #52606D "3 de 6 números" (`aria-live` NÃO; só lida ao focar). Sem botão de "mostrar PIN" (ombro). Letra ou espaço digitado: não aparece no campo e mostra o aviso.
- **Caixa de aviso**: fundo #F1EEE8 ou #E8EEF4, borda 1px #D9D2C7, padding 16px, cantos 12px, ícone ⚠ #8A5A12 + texto 16px #1F2933.
- **Botão desligado** (só onde o motivo está escrito perto): fundo #D9D2C7, texto #52606D, borda 2px #52606D; nunca some. Para PIN incompleto o botão fica ligado e, se tocado, explica (como o Salvar das áreas); desligado só durante "Aguarde...".

### Quadros (10)

**1. Aba Terapia, sem cofre**. Título 24px "Terapia". Texto 18px: "Um lugar só seu para anotar como você está e o que levar para a sessão." Texto 16px #52606D: "Antes de começar, vamos proteger com um PIN." Botão principal "Proteger minha terapia" (1 toque, largura total, 48px+). Nada de "Em breve". Sem contadores nem mensagem de culpa.

**2. Antes do PIN** (cabeçalho "Voltar", título 24px "Como funciona a proteção"). Quatro blocos curtos de 16px (título 18px/600 + 1 frase), ícone 24px à esquerda, sem ilustração:
- "O PIN": "É uma senha de 6 números, só sua. Você vai digitá-lo para abrir a terapia."
- "O que ele protege": "Sua terapia fica protegida por PIN e criptografia no aparelho. O PIN protege contra quem mexe no app, não contra quem copia os arquivos do navegador."
- "O código de recuperação": "Depois do PIN, você vai anotar um código no papel. Ele serve se você esquecer o PIN ou trocar de celular."
- "Se perder os dois": "Sem o PIN, sem o código e sem uma cópia, a terapia não pode ser recuperada. Por isso o papel é importante."
Botão principal "Continuar"; abaixo, botão secundário "Agora não" (volta à aba, nada gravado). Foco inicial no título (tabindex -1).

**3. Criar o PIN** (título "Escolha seu PIN"). Texto 16px: "Use 6 números que você lembre, mas que outra pessoa não adivinhe." Campo "PIN de 6 números". Botão "Continuar". Estados:
- Vazio: foco no campo, teclado numérico abre; "0 de 6 números".
- Digitando: pontos, "4 de 6 números".
- Incompleto ao tocar Continuar: mensagem fixa abaixo do campo (`role="status"`), ⚠: "O PIN precisa ter 6 números." Foco volta ao campo.
- Letra, espaço ou colado inválido: "Use só números, sem letras nem espaços." (o campo fica só com os dígitos aceitos; colado que não seja 6 números é recusado e o campo é limpo).
- PIN óbvio: ⚠ "Esse PIN é fácil de adivinhar (como 123456 ou 000000). Escolha outro, com números menos em sequência ou repetidos." Sem culpa, o campo é limpo, foco nele.
- Botão "Voltar" do cabeçalho: volta ao quadro 2, descarta o que digitou.

**4. Confirmar o PIN** (título "Digite o PIN de novo"). Texto 16px: "Só para ter certeza." Campo "Repita o PIN". Botão "Continuar". Erro (`role="status"`, ⚠): "Os dois PINs são diferentes. Tente de novo." Campo limpo, foco nele. "Voltar" leva ao quadro 3 com os dois campos vazios.

**5. Aguarde / Abrindo**. Depois de Continuar no quadro 4: botão vira desligado com texto "Aguarde..." (se a medição passar de ~1 s, "Abrindo..."); campo e Voltar desligados; `aria-live="polite"` lê o texto. Sem barra de progresso, sem animação obrigatória, sem som. Dura pouco; não troca de tela.

**6. Código de recuperação (tela cheia)**. Cobre também a barra de abas (sem abas, sem "Voltar" solto: ver abaixo), fundo #FAF7F2, rolagem vertical se precisar, `padding-bottom` com `env(safe-area-inset-bottom)`; o botão fica no fim da rolagem (no celular baixo, fixo embaixo com fundo para não cobrir texto). Ordem:
- Título 24px: "Seu código de recuperação".
- Texto 16px: "Anote este código no papel, agora. Guarde como guarda um documento importante. Quem tiver o código abre sua terapia sem o PIN."
- Caixa de código: cartão branco, borda 2px #1F2933, padding 16px. 6 grupos de 4 caracteres, 2 colunas x 3 linhas (no celular), em 1 linha de 6 no notebook se couber; fonte `ui-monospace`, 28px/700, `letter-spacing` 0.12em, #1F2933; cada grupo com o número pequeno "1" a "6" em 14px #52606D acima (ajuda a copiar para o papel sem pular). `user-select: none`, `-webkit-touch-callout: none`, não é campo de formulário, sem botão de copiar, baixar, compartilhar ou imprimir (não desenhar nenhum). Alfabeto sem 0, O, 1, I: não aparece confusão.
- Caixa de aviso (⚠) em destaque, 16px/600: "Sem o PIN, sem o código e sem cópia, a terapia não se recupera." Linha abaixo, 16px: "Não tire print nem salve no celular. Este código aparece só esta vez."
- Botão principal "Anotei, continuar" (largura total, 48px+).
- Sair: link-botão secundário 48px "Cancelar e voltar" abaixo do principal. Toque abre pergunta curta na própria tela (folha): "Sair sem proteger? Nada foi guardado e este código será descartado." Botões "Continuar aqui" (foco) e "Sair". Esc/Voltar do aparelho = mesma pergunta.
- Foco inicial: título. Leitor de tela: a caixa tem `role="group"` com `aria-label="Código de recuperação, 6 grupos de 4 caracteres"`; cada grupo é um elemento com `aria-label` "Grupo 1: A, B, C, D" (letras separadas por vírgula; sem ler o código inteiro de uma vez). Trocar de aba, esconder o app ou recarregar: descarta tudo (código novo se ela recomeçar).

**7. Digitar o código de volta** (título "Digite o código para conferir", tela com abas ocultas como a 6). Texto 16px: "Olhe o papel e digite o código aqui. Assim sabemos que você o anotou certo." Campo "Código de recuperação" (1 campo, 56px, `type="text"`, `autocomplete="off"`, `autocorrect="off"`, `autocapitalize="characters"`, `spellcheck="false"`, `maxlength="40"`, fonte monospace 22px, `text-transform: uppercase`; aceita espaços e hífens e ignora na conferência; sem `name` que sugira senha). Linha de apoio 16px #52606D: "Pode digitar com ou sem espaços." Botão principal "Confirmar código". Estados: foco (anel 3px), erro (⚠ #8A5A12, `role="status"`): "Esse código não confere. Confira o papel e tente de novo." (sem dizer qual caractere; o campo mantém o texto para ela corrigir). Botão secundário "Voltar": abre folha "Voltar e recomeçar?" com texto "Se você voltar, vamos criar um código novo e este deixa de valer. Anote o novo no papel." Botões "Continuar digitando" (foco) e "Voltar e recomeçar" (neutro, nunca vermelho). O código não aparece mais na tela (nó removido do DOM do quadro 6).

**8. Falha ao proteger**. Depois de confirmar o código, se a gravação falhar: volta para a mesma tela com caixa de aviso fixa (`role="status"`, ⚠ #8A5A12): "Não foi possível proteger agora. Nada foi gravado. Tente de novo." Botão principal "Tentar de novo" (repete a criação com o que já está na memória, sem pedir tudo de novo) e secundário "Cancelar", que descarta e volta à aba Terapia. Sem detalhe técnico.

**9. Terapia protegida** (provisória; some quando vier a H2/registro). Título 24px "Terapia protegida" com ✓ (ícone, não só cor), fundo #F1F4F0. Texto 16px: "Sua terapia agora está protegida por PIN e criptografia no aparelho. Registrar o dia chega nas próximas etapas. Por enquanto, não guarde nada de verdade aqui." Botão "Ir para o Dia" (secundário, 1 toque). O código foi removido da tela; o foco vai ao título. Sem confete, sem comemoração.

**10. Aba com cofre existente e trancada** (provisória até a E2-F2-H2). Título "Terapia", ícone de cadeado 24px + texto 18px "Terapia protegida". Texto 16px #52606D: "Entrar com o PIN chega em breve." Nenhum botão de criar nem de sobrescrever. Sem contagem, sem data de sessão.

### Toques e acessibilidade
- Criar PIN: aba Terapia (1), Proteger minha terapia (2), Continuar na explicação (3), PIN e Continuar (4), repetir e Continuar (5), Anotei, continuar (6), digitar o código e Confirmar (7), digitando mais o PIN duas vezes e o código.
- Cada passo: foco no título ou no primeiro campo (campo se o passo é só digitar). Erros e "Aguarde..." em `aria-live="polite"`; erro no campo ligado por `aria-describedby`. Rótulos reais (`label`), sem placeholder como rótulo. Enter ativa o botão do passo. Esc = Voltar do passo (quadro 6 e 7 perguntam).
- Alvos 48px ou mais; botões empilhados com 12px; texto mínimo 16px (14px só no número do grupo, com o grupo já falado no rótulo).
- Textos sempre via `textContent`. O artefato deve mostrar o PIN só como pontos e o código de exemplo claramente falso (ex.: "ABCD EFGH JKLM NPQR STUV WXYZ"), sem confundir com um real.
- O que NÃO mostrar: promessas de inviolável, contagem de tentativas, cores fortes, frase que culpe ("você deveria ter..."), código em campo selecionável, botão de copiar, PIN em texto aberto.
- E-ink futuro: sem animação; passo e erros já são texto; grupo de código com número de grupo em texto.

### Quadros para o artefato
1 aba Terapia sem cofre; 2 explicação; 3a PIN vazio e digitando, 3b PIN óbvio e tamanho/letras (lado a lado); 4 confirmar com erro "diferentes"; 5 "Aguarde..." e "Abrindo..."; 6 código em tela cheia (celular) e versão larga (notebook), mais a pergunta de sair; 7 digitar o código com erro e a folha "Voltar e recomeçar?"; 8 falha com "Tentar de novo"; 9 Terapia protegida; 10 aba trancada.

## Entrar na aba Terapia com o PIN (E2-F2-H2, D43, D44, D45, D52)

Tom: o mesmo da H1. Calmo, curto, sem culpa. Errar o PIN e esperar são coisas normais, não "falha". Nada de vermelho, caveira, "bloqueada!", "alerta", "invasor", nem nada que diga que alguém tentou entrar. Só os tokens do guia: azul #2F5D8A (ação), ⚠ #8A5A12 (atenção), #E8EEF4 e #F1EEE8 (caixas), #F1F4F0 (pronto), #52606D (apoio), #D9D2C7 (desligado). Não usar roxo. Sem animação obrigatória (contagem muda de número, não de forma), sem som, sem vibração.

### Reaproveita da H1 (nada novo de visual)
Campo de PIN (um campo só, 56px, marcas decorativas, "N de 6 números"), caixa de aviso (⚠ + texto), botão desligado, folha de pergunta (`perguntar`), cadeado 24px. Atenção: o campo de entrada **não** usa a borda de erro #8A5A12 por muito tempo; ela some quando a usuária volta a digitar.

### Componente novo: faixa de aviso no topo da coluna
Caixa de aviso (fundo #F1EEE8, borda 1px #D9D2C7) logo abaixo do título e acima do campo, para recados que explicam por que a tela está assim ("A terapia foi trancada"). Fica sempre no DOM como `role="status"`, só o conteúdo muda. Some quando a usuária começa a digitar ou entra. Não é um botão e não tem "x".

### Quadros (12)
Todos têm título 24px "Terapia", coluna de 720px, abas visíveis (exceto onde dito), botão principal largura total 48px+, botões empilhados com 12px.

**TerapiaEntrar** (cofre existente, trancado, PIN vazio). Título "Terapia". Linha com cadeado 24px + "Terapia protegida" (18px). Texto 16px #52606D: "Digite seu PIN para entrar." Rótulo "PIN de 6 números". Campo, "0 de 6 números". Botão principal "Entrar". Abaixo, link "Esqueci o PIN" (alvo 48px, 16px, azul #2F5D8A, sublinhado, alinhado à esquerda). Sem humor, data, contagem nem "último registro". Estados:
- Foco inicial: **no campo** ao entrar na aba (teclado numérico abre). Anel 3px #2F5D8A.
- Digitando: pontos, "4 de 6 números". Letra ou espaço: não aparece e mostra "Use só números, sem letras nem espaços." (igual à H1).
- Incompleto ao tocar "Entrar": "O PIN precisa ter 6 números." (igual à H1), foco no campo. O botão fica ligado (como na H1); só se desliga durante a abertura.
- Enter no campo = "Entrar".
- Colado que não seja 6 números: recusado e campo limpo (igual à H1).

**TerapiaEntrarErro** (PIN errado). Mesma tela. Faixa ⚠ com `role="status"`: "PIN incorreto. Tente de novo." Sempre igual: não diz quantos números acertou, nem se o cofre existe ou está quebrado. Campo limpo, borda 2px #8A5A12 até a próxima tecla, foco no campo. Do 3º ao 4º erro seguido (parte 2), uma segunda linha 16px na mesma caixa: "Mais 2 tentativas antes de esperar." / "Mais 1 tentativa antes de esperar." (singular certo). Sem número de erros já feitos, sem "falhou", sem vermelho. O 5º erro leva a TerapiaEspera. Até a parte 2 existir, só a primeira linha.

**TerapiaErroInesperado** (qualquer erro do cofre fora o PIN errado). Mesma tela de TerapiaEntrar, faixa ⚠: "Não foi possível abrir agora. Tente de novo." Texto fixo, sem detalhe, sem código de erro. Campo mantém o que ela digitou? Não: limpo, foco nele. Não conta como erro de PIN (não vira espera). Nada é apagado.

**TerapiaAbrindo** (derivação em andamento, igual ao quadro 5 da H1). Botão "Entrar" vira desligado com "Aguarde..." e, passando de ~1 s, "Abrindo..." (D52). Campo e "Esqueci o PIN" desligados (`disabled`; o link vira texto cinza #52606D, não some). `aria-live="polite"` no botão lê "Aguarde..." / "Abrindo...". Sem barra, sem animação. Dura pouco; não troca de tela. Ao terminar, o campo é limpo, certo ou errado.

**TerapiaEspera** (parte 2; 5 erros seguidos). Título "Terapia", cadeado + "Terapia protegida". Caixa de aviso (#E8EEF4, ícone de relógio ou ⚠ ao lado do texto): "Muitas tentativas. Tente de novo em 0:30." O tempo (mm:ss, 24px/700, algarismos tabulares) muda a cada segundo. Campo "PIN de 6 números" **desligado** (fundo #D9D2C7, texto #52606D, borda 2px #52606D, sem foco) e botão "Entrar" desligado. Texto 16px abaixo: "Isso é só uma pausa. Sua terapia está protegida e nada foi apagado." "Esqueci o PIN" continua ligado e visível. Ao chegar a 0:00: campo e botão ligam sozinhos, a caixa troca para "Pode tentar de novo." (`aria-live="polite"`) e o foco vai ao campo. Recarregar ou reabrir o app continua a contagem do ponto certo.
- Leitor de tela: a contagem visível fica `aria-hidden`; um texto só para leitor (`role="status"`) anuncia no começo "Muitas tentativas. Tente de novo em 30 segundos." (ou "1 minuto", "5 minutos", "15 minutos") e no fim "Pode tentar de novo." Nunca anunciar segundo a segundo.
- Formato: abaixo de 1 h, sempre "m:ss" (0:30, 1:00, 14:59). Esperas de 1, 5 e 15 min aparecem como "1:00", "5:00", "15:00".
- Em tela pequena, a caixa ocupa a largura toda e o tempo fica em linha própria, sem cortar.

**TerapiaDestrancada** (provisória; some quando vier o registro real, E2-F4). Fundo #F1F4F0. Título 24px com cadeado aberto + "Terapia protegida" (ícone, não só cor). Texto 16px: "Você entrou. Registrar o dia chega nas próximas etapas." Caixa de aviso ⚠: "Por enquanto, não guarde nada de verdade aqui." Botão principal "Trancar agora" (48px+, largura total). Botão secundário "Ir para o Dia". Sem lista, sem registros, sem humor, sem contagem. Foco inicial: o título (tabindex -1). Ao tocar "Trancar agora": tranca na hora, a tela volta a TerapiaEntrar (sem faixa de recado, ela mesma trancou), foco no campo. Não pede confirmação (é só trancar; nada se perde se não houver texto pendente). Se houver texto pendente e a gravação falhar, vai a TerapiaGravacaoFalhou.

**TerapiaTrancadaOutraAba** (E2-F2-H7, texto PROVISÓRIO, o `design` confere). Trancou na hora porque outra aba apagou, restaurou ou trocou o PIN da terapia. É a TerapiaEntrar com faixa de cadeado (`role="status"`): "Por segurança, a terapia foi trancada porque foi mudada em outra aba. Entre de novo com o PIN (se você trocou o PIN lá, use o PIN novo)." (recado `trancada-outra-aba`). A tela redesenha sozinha, sem esperar clique, e nada da terapia fica visível.

**TerapiaTrancadaInatividade** (trancou sozinha por tempo ou ao voltar ao app). É TerapiaEntrar com a faixa de aviso (`role="status"`, ícone de cadeado fechado): "A terapia foi trancada." e abaixo, 16px: "Ela tranca sozinha depois de um tempo sem usar ou quando você fica um tempo fora do app. Digite o PIN para entrar." Não cita minutos exatos. Foco: no campo ao voltar à aba Terapia; se o app voltou do segundo plano, o campo recebe o foco e o recado é lido uma vez. Antes de aparecer qualquer coisa, o conteúdo da terapia já saiu da tela (nada de piscar o conteúdo antigo). A faixa some quando ela digita ou entra.

**TerapiaGravacaoFalhou** (parte 1, gancho; o campo de texto real só chega na E2-F4). Aparece só quando ela tocou "Trancar agora" (ou trocou de aba) e **não deu para salvar** o que estava escrito. Terapia continua aberta. Título "Terapia protegida". Caixa de aviso ⚠ em destaque 16px/600: "Não foi possível salvar o que você escreveu. A terapia continua aberta." Linha 16px: "Se trancar agora, o que não foi salvo pode se perder." Botões: principal "Tentar salvar de novo" e secundário "Trancar mesmo assim" (neutro, nunca vermelho; ao tocar, tranca e vai a TerapiaEntrar). Foco inicial: no aviso (título). Sem detalhe técnico.
- Ao esconder o app (sem tempo de perguntar): tranca mesmo assim; ao voltar, TerapiaEntrar traz a faixa: "A terapia foi trancada. Parte do que você escreveu pode não ter sido salva." Mesmo tom, sem culpa.

**TerapiaEsqueci** ("Esqueci o PIN: em breve"). Cabeçalho "Voltar" 48px + título 24px "Esqueci o PIN". Texto 18px: "Em breve." Texto 16px: "Esta parte ainda está sendo feita. Sua terapia continua guardada e nada foi apagado." Botão principal "Voltar" (volta a TerapiaEntrar, ou a TerapiaEspera se estava esperando). Sem outro botão, sem promessa de data. Foco inicial: título. Esc = Voltar.

**TerapiaJaExiste** (aviso de cofre criado em outra aba, ao confirmar o código na criação). Sai do fluxo de criação, descarta PIN e código novos da memória e mostra TerapiaEntrar com faixa ⚠ (`role="status"`, em destaque): "Já havia uma terapia protegida neste aparelho. O código que você acabou de anotar não vale; use o PIN e o código antigos." Foco: na faixa, depois o campo. A faixa fica até ela digitar. Nada foi sobrescrito.

**TerapiaVoltarCodigo** (Voltar do Android e gesto de voltar nos passos do código e da conferência). Sem tela nova: abre a folha que já existe. No passo do código: "Sair sem proteger?" com "Nada foi guardado e este código será descartado.", botões "Continuar aqui" (foco) e "Sair". No passo de conferir: "Voltar e recomeçar?" com "Se você voltar, vamos criar um código novo e este deixa de valer. Anote o novo no papel.", botões "Continuar digitando" (foco) e "Voltar e recomeçar". "Continuar" fecha a folha, mantém o passo e o mesmo código. Folha aberta + Voltar de novo = fecha a folha (continua). O gesto não pode sair da aba nem do app enquanto a pergunta não for respondida.

**TerapiaQuebrada** (já existe; só confirmar). Sem campo de PIN nem "Esqueci o PIN": "Não foi possível ler os dados da terapia neste aparelho. Nada foi apagado." Sem botão novo nesta história (a saída é a E2-F3-H3).

### Acessibilidade e toques
- Entrar: aba Terapia (1), digitar PIN e "Entrar" (2). Trancar: "Trancar agora" (1). Destrancada para o Dia: "Ir para o Dia" (1). Esqueci: link (1), Voltar (1).
- Foco: campo de PIN em TerapiaEntrar, TerapiaEntrarErro, TerapiaErroInesperado, TerapiaTrancadaInatividade e ao fim da espera; título nas demais.
- Erros, "Aguarde..."/"Abrindo...", recados de trancada e fim da espera em `aria-live="polite"` (região sempre no DOM). O campo liga a região por `aria-describedby`. Nunca `assertive`.
- Cor nunca é a única informação: aviso sempre com ícone e palavras; espera com número e texto; campo desligado com borda e texto cinza.
- Texto mínimo 16px (contagem 24px), alvos 48px, nada cortado em tela pequena (320px), rótulo real (`label`) no campo, sem placeholder como rótulo.
- Textos só com `textContent`. A terapia sai do DOM ao trancar (nós removidos, não escondidos); o artefato deve mostrar o PIN só como pontos.
- O que NÃO mostrar: quantos erros já fez, hora do último erro, "tentativa de invasão", dica do PIN, "mostrar PIN", cores fortes, frase que culpe ("você errou de novo"), humor ou data de sessão.
- E-ink futuro: contagem em texto (m:ss) trocando sem animação; estados já têm palavras.

### Quadros para o artefato
1 TerapiaEntrar (vazio e digitando, lado a lado); 2 TerapiaEntrarErro (1º erro e 3º erro com "Mais 2 tentativas antes de esperar."); 3 TerapiaErroInesperado; 4 TerapiaAbrindo ("Aguarde..." e "Abrindo..."); 5 TerapiaEspera (0:30 e 15:00, e o instante "Pode tentar de novo."); 6 TerapiaDestrancada; 7 TerapiaTrancadaInatividade; 8 TerapiaGravacaoFalhou (e a faixa ao voltar); 9 TerapiaEsqueci; 10 TerapiaJaExiste; 11 TerapiaVoltarCodigo (as duas folhas, já desenhadas na H1); 12 TerapiaQuebrada. Os quadros 2, 5 e a faixa de "tentativas" são da parte 2; os demais, da parte 1.

## Apagar e recomeçar (E2-F3-H3, D43, D56, D57, exigências 5, 7, 8 e 11)

Tom: a saída honesta, não um castigo. Calmo, direto, sem culpa ("Tudo bem esquecer o PIN. Dá para recomeçar."). Nada de vermelho forte, caveira, lixeira dramática, "perigo!" nem contagem regressiva. O peso vem de texto e ícone ⚠ #8A5A12, não de cor. Nunca pede o PIN (ela pode tê-lo esquecido). Sem "inviolável" nem "ninguém acessa". Só tokens do guia; sem roxo; sem animação; sem som.

### Reaproveita e o que é novo
- Reaproveita: cabeçalho "Voltar" 48px + título 24px, caixa de aviso (⚠ #8A5A12, fundo #F1EEE8, borda 1px #D9D2C7), botão principal azul 48px+ largura total, botão secundário, botão desligado (#D9D2C7, texto e borda #52606D), faixa `role="status"`, folha não usada aqui.
- **Link "Apagar e recomeçar"**: 16px, cor #52606D (apoio, de propósito mais discreto que o azul de "Esqueci o PIN"), sublinhado, alvo 48px de altura, alinhado à esquerda, sempre com texto (sem ícone de lixeira). Contraste de #52606D sobre #FAF7F2 passa de 4,5:1.
- **Botão "Apagar agora"** (destrutivo, só no passo 2): mesmo tamanho dos outros (48px+, largura total), fundo branco, borda 2px #8A5A12, texto 16px/700 #1F2933 com ⚠ à esquerda. Nunca azul preenchido, nunca vermelho, nunca o botão de destaque. Desligado: padrão do guia (#D9D2C7 / #52606D) e o motivo escrito logo acima.
- **Campo da palavra**: o campo de texto do guia (56px, anel de foco 3px #2F5D8A, rótulo real 16px/600), `type="text"`, monospace 22px, `text-transform: uppercase`, `autocomplete="off"`, `autocorrect="off"`, `autocapitalize="characters"`, `spellcheck="false"`, sem `<form>` com envio. Não é campo de senha (a palavra aparece, não pontos).
- Telas de apagar não mostram a barra de abas (como o código da H1): só "Voltar" e o conteúdo, para ninguém tocar numa aba no meio sem querer.

### Como o link aparece nos quatro lugares
Regra: o link só existe com a terapia trancada ou quebrada; destrancada, nenhuma tela o mostra. Em todos, vem **depois** do botão principal e de "Esqueci o PIN", separado por 8px, nunca ao lado de "Entrar", nunca com cor de ação. A ordem de Tab é: campo, Entrar, Esqueci o PIN, Apagar e recomeçar. Ao tocar, abre TerapiaApagar1 (1 toque) com o "Voltar" levando de volta à tela de onde veio.
1. **Tela do PIN** (TerapiaEntrar): abaixo de "Esqueci o PIN".
2. **Espera** (TerapiaEspera): continua ligado durante toda a contagem; é a única coisa ligada além de "Esqueci o PIN". Ao tocar, a contagem segue por trás e, ao voltar, a tela reflete o tempo certo.
3. **Esqueci o PIN**: vira botão (ver TerapiaEsqueciApagar).
4. **Cofre quebrado**: vira botão secundário (ver TerapiaQuebradaComApagar).
Durante "Aguarde..." / "Abrindo...", o link fica desligado como texto cinza (igual a "Esqueci o PIN", sem sumir).

### Quadros (9)
Todos: coluna de 720px, título 24px, botões empilhados com 12px, texto mínimo 16px. Cada passo do apagar tem cabeçalho "Voltar" (volta um passo sem apagar; no passo 1, volta à tela de origem).

**TerapiaEntrar com link** (e **TerapiaEntrarErro** igual). Igual ao quadro da H2 e, depois de "Esqueci o PIN", a linha 48px: link "Apagar e recomeçar". Nada mais muda: "Entrar" continua o único botão azul. Sem texto explicando o link nesta tela (a explicação vem no passo 1).

**TerapiaEsperaComApagar**. Igual à TerapiaEspera (caixa com o tempo, campo e "Entrar" desligados, texto "Isso é só uma pausa..."). Abaixo, ligados: "Esqueci o PIN" e "Apagar e recomeçar". Ao chegar a 0:00 tudo liga como já definido e o link segue no mesmo lugar. O link não conta tempo nem some.

**TerapiaEsqueciApagar** (a tela "Esqueci o PIN", sem o "Em breve"). Cabeçalho "Voltar" + título "Esqueci o PIN". Texto 18px: "Tudo bem esquecer o PIN. Dá para recomeçar." Texto 16px: "Se quiser, dá para apagar a terapia deste aparelho e começar de novo. Isso não pode ser desfeito." Botão principal (azul, 48px+): "Voltar" (volta a TerapiaEntrar, ou à espera se estava esperando). Botão secundário: "Apagar e recomeçar" (abre TerapiaApagar1). Nada sobre código de recuperação (isso é da E2-F2-H3). Foco inicial: título. Esc = Voltar. Aqui o apagar é botão (não link) porque é a única ação real da tela; mesmo assim, o azul fica em "Voltar".

**TerapiaQuebradaComApagar**. Sem campo de PIN. Título "Terapia". Caixa de aviso ⚠: "Não foi possível ler os dados da terapia neste aparelho. Nada foi apagado." Abaixo, 16px: "Se quiser, dá para apagar a terapia deste aparelho e começar de novo. Isso não pode ser desfeito." Botão secundário "Apagar e recomeçar" (48px+, largura total, o único botão da tela). Foco inicial: título.

**TerapiaApagar1** (passo 1, aviso). Cabeçalho "Voltar", título "Apagar a terapia deste aparelho?". Sem barra de abas. Ordem:
- Texto 18px: "Tudo bem esquecer o PIN. Dá para recomeçar."
- Caixa de aviso em destaque (⚠, 16px/600): "Isso não pode ser desfeito."; abaixo, 16px: "Sem o PIN, sem o código e sem uma cópia, o que for apagado não volta."
- Bloco "Vai ser apagado" (título 18px/600, lista curta com marcador, 16px):
  - "A terapia guardada neste aparelho."
  - "O PIN e o código de recuperação que valiam para ela."
  - "A cópia de segurança que o app guarda se algo der errado."
  - "O controle de tentativas de PIN e qualquer outro rastro da terapia neste aparelho."
- Bloco "Não será apagado" (mesmo estilo):
  - "A cópia da terapia que você tenha guardado em arquivo. Ela continua só com você e ainda pede o código."
  - "Suas tarefas, áreas e o Dia."
- Frase de cópia (16px, #52606D), enquanto a cópia em arquivo não existe: "A cópia da terapia em arquivo chega em breve; por isso, por enquanto, ainda não guarde nada de verdade aqui." (Quando a E2-F3-H2 sair, esta frase vira a sugestão "Se você tiver uma cópia da terapia, guarde-a antes de apagar", com caminho para a cópia. Ela deve ficar numa constante só, para ser achada por busca.)
- Botão principal azul: "Não apagar". Botão secundário: "Continuar".
- Foco inicial: **"Não apagar"** (critério do backlog; é o botão seguro). Para o leitor de tela não perder o aviso, o título é um `h1` ligado ao botão por `aria-describedby` apontando para a caixa "Isso não pode ser desfeito." e a região do passo é anunciada ao entrar. Anel de foco 3px #2F5D8A visível. O rolar leva o título e o aviso à vista ao entrar (foco sem pular a tela para baixo: `preventScroll`).
- "Não apagar" = Voltar = Esc = gesto do Android: voltam à tela de origem, nada foi mexido. Nada digitado, nada guardado.
- Celular: o texto rola; "Não apagar" e "Continuar" ficam no fim, empilhados, com `padding-bottom` de `env(safe-area-inset-bottom)`. Em 320px nada é cortado.

**TerapiaApagar2** (passo 2, confirmar). Cabeçalho "Voltar" (volta ao passo 1, descarta o que digitou), título "Para confirmar, digite APAGAR". Texto 16px: "Depois disso a terapia deste aparelho some para sempre." Rótulo do campo "Digite APAGAR" (a palavra vem da constante única). Campo vazio, foco inicial **no campo**. Linha de apoio 16px #52606D: "Pode digitar em minúsculas." Acima de "Apagar agora", quando desligado, a linha: "O botão liga quando você digitar a palavra." (parte do texto, não só cor). Botões: principal azul "Não apagar"; abaixo "Apagar agora" (destrutivo, ver acima). Estados:
- Vazio ou diferente: "Apagar agora" desligado (#D9D2C7), sem mensagem de erro (digitar errado não é erro, é ainda não ter terminado).
- Certo (com ou sem maiúsculas, espaços nas pontas ignorados): "Apagar agora" liga, a linha de apoio troca para "Pronto. Se quiser mesmo, toque em Apagar agora." (`aria-live="polite"`, avisa quando liga). Só texto e botão mudam; o campo não ganha verde nem vermelho.
- Foco: anel 3px #2F5D8A. Enter com a palavra certa = "Apagar agora"; com a errada, nada acontece.
- Sair da tela (trocar de aba, esconder o app, recarregar) reinicia no passo 1, campo vazio.

**TerapiaApagando** (depois de tocar "Apagar agora"). Mesma tela do passo 2, sem trocar de quadro: campo, "Voltar", "Não apagar" e "Apagar agora" todos desligados (`disabled`), o texto do botão vira "Apagando...". Região `aria-live="polite"` lê "Apagando...". Sem barra, sem animação. Dura pouco. Segundo toque, Enter ou duplo clique não fazem nada.

**TerapiaApagado / volta ao convite** (sucesso). Aba Terapia sem cofre (igual ao quadro 1 da H1), com uma faixa no topo (fundo #F1F4F0, ✓ no ícone, `role="status"`, 16px): "Pronto. A terapia deste aparelho foi apagada." Linha 16px logo abaixo: "A nova terapia terá PIN e código de recuperação novos. Os antigos deixam de valer." Depois, o convite de sempre: "Um lugar só seu..." e o botão principal "Proteger minha terapia". O aviso "Por enquanto, não guarde nada de verdade aqui" continua onde já está. Foco inicial: a faixa (para o leitor ler o recado) e o primeiro Tab vai a "Proteger minha terapia". Sem confete, sem comemoração. Nenhum traço do que foi digitado fica na tela (nós do passo 2 removidos).

**TerapiaApagarFalhou**. Fica no passo 2 (mesma tela, campo vazio, todos os botões religados). Caixa de aviso ⚠ no topo da coluna, `role="status"`, 16px/600: "Não foi possível apagar tudo agora. Tente de novo." Linha 16px: "Nada foi mexido além do que já foi apagado." Botão principal azul: "Tentar de novo" (repete o apagar; o campo já tem a palavra, então liga sem digitar de novo). Secundário: "Não apagar" (volta à tela de origem). Sem detalhe técnico, sem código de erro. Foco inicial: a caixa de aviso (título), depois "Tentar de novo". Se sobrou algum resto, a aba trata como terapia existente ou quebrada e o link "Apagar e recomeçar" continua disponível; a aba não oferece "Proteger minha terapia" até limpar.

### Acessibilidade e toques
- Toques: de TerapiaEntrar até apagado: link (1), Continuar (2), digitar APAGAR e Apagar agora (3). Mínimo de 3 ações separadas, de propósito. "Não apagar" cancela em 1 toque em qualquer passo.
- Foco: "Não apagar" no passo 1; título na falha; campo no passo 2; faixa no sucesso. "Não apagar" é o primeiro botão na ordem e o primário em ambos os passos; "Apagar agora" nunca recebe foco sozinho.
- Esc, Voltar do Android e gesto voltam um passo sem apagar; do passo 1 vão à tela de origem sem sair da aba.
- `aria-live="polite"` (região sempre no DOM, nunca `assertive`) para: "Pronto. Se quiser mesmo...", "Apagando...", falha e sucesso. O campo liga a região por `aria-describedby`.
- Cor nunca é a única informação: o destrutivo tem borda #8A5A12 mais ⚠ mais palavra "Apagar"; desligado tem texto cinza e a linha que explica; aviso tem ícone e palavras.
- Alvos 48px (link incluído), texto mínimo 16px, rótulos reais, 320px sem cortes.
- Textos só com `textContent`. A palavra digitada nunca vai para storage, URL, título ou console.
- O que NÃO mostrar: vermelho forte, lixeira ou caveira, contagem regressiva para apagar, "segure para apagar", PIN ou código, promessa de que "ninguém" vai conseguir ler, frase de culpa ("você deveria ter feito cópia"), pedido do PIN.
- E-ink futuro: tudo já é texto; botão destrutivo vira só borda grossa preta com a palavra "Apagar agora"; sem animação.

### Quadros para o artefato
1 TerapiaEntrar com link (e o erro igual); 2 TerapiaEsperaComApagar (0:30, link ligado); 3 TerapiaEsqueciApagar; 4 TerapiaQuebradaComApagar; 5 TerapiaApagar1 (celular, rolado até os botões); 6 TerapiaApagar2 (vazio com "Apagar agora" desligado, e certo com o botão ligado, lado a lado); 7 TerapiaApagando; 8 TerapiaApagado (volta ao convite); 9 TerapiaApagarFalhou. Os quadros 1 a 4 mostram só onde o link entra; os 5 a 9 são o fluxo novo.

## Esqueci o PIN: entrar com o código (E2-F2-H3, D16, D45, D46, D52)

Tom: o mesmo da H1, H2 e F3-H3. Esquecer o PIN é normal ("Tudo bem, isso acontece."). Sem culpa, sem susto, sem vermelho, sem "invasor". Só tokens do guia (azul #2F5D8A para ação, ⚠ #8A5A12, caixas #F1EEE8 e #E8EEF4, #F1F4F0 para pronto, #52606D apoio, #D9D2C7 desligado). Sem roxo, sem animação, sem som. Nunca "inviolável", "ninguém acessa" nem "criptografia forte". Em nenhum quadro aparece o código nem o PIN em texto aberto; o artefato mostra o código só como letras escondidas (pontos) e o PIN só como pontos.

### Reaproveita e o que muda
- Reaproveita: cabeçalho "Voltar" 48px + título 24px; caixa de aviso (⚠); botão desligado; campo de PIN com 6 marcas e "N de 6 números" (H1); regras e mensagens de PIN fácil e de "os dois PINs são diferentes" (H1); quadro de espera (H2); botão "Apagar e recomeçar" e suas telas (F3-H3, nada muda nelas).
- **Campo do código**: igual ao da conferência da H1 (56px, anel 3px #2F5D8A, rótulo real 16px/600, monospace 22px, `maxlength="40"`, `autocomplete="off"`, `autocorrect="off"`, `autocapitalize="off"`, `spellcheck="false"`, sem `name`, sem `<form>`), mas **com as letras escondidas** (`type="password"`, pontos). Sem "mostrar", copiar nem colar especial. Enter faz o mesmo que "Continuar". Desligado: fundo #D9D2C7, texto #52606D, borda 2px #52606D, sem foco.
- Todas as telas deste fluxo ficam **sem barra de abas** (como o apagar), só "Voltar" e o conteúdo.
- Troca em relação à F3-H3: a tela "Esqueci o PIN" deixa de ter só o apagar. **TerapiaEsqueciApagar passa a ser TerapiaEsqueciCodigo**; "Apagar e recomeçar" vira o último item (discreto). O "Em breve" não existe mais.

### Quadros (8 mais variações)
Coluna de 720px, título 24px, botões empilhados com 12px, texto mínimo 16px, alvos 48px, 320px sem cortes.

**TerapiaEsqueciCodigo** (entrada da tela). Cabeçalho "Voltar" + título "Esqueci o PIN". Ordem, de cima para baixo (e a mesma ordem do Tab):
1. Texto 18px: "Tudo bem, isso acontece. Digite o código de recuperação que você anotou no papel."
2. Rótulo "Código de recuperação" e campo (letras escondidas).
3. Ajuda 16px #52606D (ligada ao campo por `aria-describedby`): "O código tem 24 caracteres (letras e números). Pode digitar com ou sem espaços e hífens, em maiúsculas ou minúsculas. As letras ficam escondidas enquanto você digita."
4. Caixa de aviso ⚠ 16px (também no `aria-describedby`): "Quem tem o código abre sua terapia sem o PIN. Guarde o papel em lugar seguro."
5. Botão principal azul "Continuar" (largura total, 48px+).
6. Botão secundário "Voltar" (volta à tela do PIN; descarta o que digitou).
7. **Por último, separado por 24px e uma linha fina #D9D2C7**: frase 16px #52606D "Se você perdeu o código também, dá para apagar a terapia deste aparelho e começar de novo. Isso não pode ser desfeito." e o link "Apagar e recomeçar" (16px, #52606D, sublinhado, alvo 48px, à esquerda, sem ícone; é o mesmo link discreto da F3-H3, nunca azul). Ao tocar abre TerapiaApagar1 com "Voltar" levando de volta a esta tela.
- Estados: vazio (foco no campo, teclado de letras abre); digitando (pontos); foco com anel 3px. "Continuar" fica sempre ligado, exceto em Aguarde e espera.
- Código vazio, curto, longo ou com caracteres fora do alfabeto ao tocar "Continuar": a mesma mensagem fixa de TerapiaEsqueciCodigoErro (sem dizer qual caractere); o campo é limpo e o foco volta nele. Esses casos não contam como tentativa, e a tela não diz isso.
- Foco inicial: no campo. Esc, Voltar do Android e gesto = "Voltar".
- Linha extra, só quando já houve erro de PIN ou de código no freio: ver "Mais N tentativas" abaixo.

**TerapiaEsqueciCodigoErro** (código não confere). Mesma tela. Caixa ⚠ no topo da coluna, abaixo do título, `role="status"`: "Esse código não confere. Confira o papel e tente de novo." **Única e fixa**: vale para código errado, vazio, curto, longo ou com letra fora do alfabeto; nunca diz qual grupo ou caractere, nem quantos acertou. Campo limpo, borda 2px #8A5A12 até a próxima tecla, foco no campo. Do 3º ao 4º erro seguido (somando erros de PIN e de código, freio único), segunda linha 16px na mesma caixa: "Mais 2 tentativas antes de esperar." / "Mais 1 tentativa antes de esperar." (singular certo). Sem número de erros feitos, sem "falhou". O 5º erro leva a TerapiaEsqueciEspera.
- Outro erro do cofre (não conta no freio): caixa ⚠ diferente e também fixa, "Não foi possível conferir agora. Tente de novo." Campo limpo, foco nele. Sem detalhe.

**TerapiaEsqueciEspera** (reaproveita o quadro TerapiaEspera da H2). Cabeçalho "Voltar" + título "Esqueci o PIN". Caixa #E8EEF4 com ⚠ ou relógio: "Muitas tentativas. Tente de novo em 0:30." (m:ss 24px/700, algarismos tabulares, muda a cada segundo; esperas de 0:30, 1:00, 5:00, 15:00). Texto 16px: "Isso é só uma pausa. Sua terapia está protegida e nada foi apagado." **Campo do código e "Continuar" desligados** (sem foco). **Ligados**: "Voltar" e "Apagar e recomeçar" (mesma posição e mesmo link discreto, com a frase). O código certo digitado antes da pausa não vale: nada é aberto durante a espera. Ao chegar a 0:00: campo e botão ligam, a caixa troca para "Pode tentar de novo." e o foco vai ao campo. Recarregar continua a contagem do ponto certo.
- Leitor de tela: contagem visível `aria-hidden`; texto só para leitor `role="status"` anuncia "Muitas tentativas. Tente de novo em 30 segundos." (ou "1 minuto", "5 minutos", "15 minutos") e, no fim, "Pode tentar de novo." Nunca segundo a segundo.
- Se outra aba puser a espera no meio do caminho (nos passos do PIN novo), tudo é descartado e a tela vira esta.

**TerapiaEsqueciAbrindo** (conferindo o código). Mesma tela de TerapiaEsqueciCodigo. "Continuar" vira desligado com "Aguarde..." e, passando de ~1 s, "Abrindo..." (D52). Campo, "Voltar" e "Apagar e recomeçar" desligados (texto cinza, sem sumir). `aria-live="polite"` lê o texto. Sem barra, sem animação. Toque duplo e Enter repetido não fazem nada. O mesmo "Aguarde..." / "Abrindo..." vale ao gravar o PIN novo (ver TerapiaEsqueciPinConfirmar). O Voltar do Android não faz nada durante esse estado. Entre os passos o cofre fica **trancado**; a tela não mostra isso.

**TerapiaEsqueciPinNovo** (código certo). Cabeçalho "Voltar" + título "Escolha um PIN novo". Caixa de apoio #F1F4F0 com ✓ (ícone e texto): "Código conferido. Agora escolha um PIN novo." Texto 16px: "Use 6 números que você lembre, mas que outra pessoa não adivinhe." Rótulo "PIN novo de 6 números", campo de PIN da H1 (marcas, "N de 6 números", pontos). Botão principal "Continuar". "Voltar" do cabeçalho: volta ao código **descartando-o da memória** (precisa digitar de novo; nenhuma pergunta). Mensagens (iguais às da H1, `role="status"`, ⚠, campo limpo e foco nele): "O PIN precisa ter 6 números." / "Use só números, sem letras nem espaços." / PIN fácil: "Esse PIN é fácil de adivinhar (como 123456 ou 000000). Escolha outro, com números menos em sequência ou repetidos." Foco inicial: campo. Esc = Voltar.

**TerapiaEsqueciPinConfirmar**. Título "Digite o PIN novo de novo". Texto: "Só para ter certeza." Rótulo "Repita o PIN novo", campo de PIN. Botão "Criar PIN novo" (principal). Erro (`role="status"`, ⚠): "Os dois PINs são diferentes. Tente de novo." Campo limpo, foco nele. "Voltar" leva a TerapiaEsqueciPinNovo com os dois campos vazios. Ao tocar "Criar PIN novo": "Aguarde..." e depois "Abrindo..." (mesmo estado desligado; campo e "Voltar" desligados). Se o código deixar de conferir nesse instante (outra aba o trocou), vale a mensagem fixa do código errado, a tela volta a TerapiaEsqueciCodigoErro e conta no freio. Foco inicial: campo.

**TerapiaEsqueciSucesso** (a terapia abre sozinha). Tela de terapia aberta (TerapiaDestrancada, H2), com **faixa no topo** (fundo #F1F4F0, ✓ no ícone, `role="status"`, lida pelo leitor de tela): título da faixa 16px/700 "PIN novo criado. Sua terapia está aberta." e abaixo, 16px: **"Seu código de recuperação continua o mesmo. Guarde o papel em lugar seguro: quem tem o código abre sua terapia."** Sem prometer código novo, sem confete. Em seguida o resto da tela como na H2 ("Trancar agora", "Ir para o Dia", aviso "Por enquanto, não guarde nada de verdade aqui."). Foco inicial: a faixa (para o leitor ler), depois Tab em "Trancar agora". A faixa fica até ela sair da tela ou trancar. O PIN antigo deixa de abrir; o código continua abrindo.
- Variação **TerapiaEsqueciSucessoEscondeu** (ela escondeu o app durante a gravação): o PIN novo vale, a terapia tranca em seguida e a tela do PIN (TerapiaEntrar) mostra uma faixa ⚠/✓ `role="status"`: "PIN novo criado. Entre com ele." Foco no campo. Nada aberto por trás.

**TerapiaEsqueciFalha** (falha no meio). Mesma tela do passo de confirmar (campo limpo). Caixa ⚠ `role="status"`, 16px/600: "Não foi possível criar o PIN novo. Seu PIN antigo continua valendo e nada foi apagado." Botão principal "Tentar de novo" (repete a criação com o PIN novo já em memória; se o código já foi descartado, volta a pedir o código), secundário "Voltar" (volta à tela do PIN, descartando tudo). Sem detalhe técnico, sem código de erro. Foco inicial: a caixa de aviso, depois "Tentar de novo". O cofre continua trancado.

### Ordem na tela "Esqueci o PIN" (resumo)
Título, frase de acolhimento, campo do código, ajuda, aviso do papel, **Continuar** (azul), **Voltar**, linha fina e, **por último e discreto**, "Apagar e recomeçar" (cinza #52606D, sublinhado). Só "Continuar" é azul. Durante a espera ou "Aguarde...", o campo e "Continuar" ficam desligados; só "Voltar" e "Apagar e recomeçar" ficam ligados na espera; no "Aguarde..." tudo fica desligado.

### Voltar, Esc, esconder o app
- Esc, Voltar do Android e gesto recuam um passo: confirmar para PIN novo; PIN novo para código (descarta o código); código para a tela do PIN. Nunca saem da aba. Durante "Aguarde..." não fazem nada. Sem folha de pergunta (nada de valor se perde, só o que ela digitou).
- Esconder o app ou trocar de aba descarta código, PIN novo e confirmação e volta à tela do PIN (o PIN antigo continua valendo). Não há faixa de recado nesse caso (nada foi aberto).
- O bloqueio por tempo da H2 vale para a terapia aberta depois do PIN novo.

### Toques e acessibilidade
- Toques: de TerapiaEntrar até terapia aberta: "Esqueci o PIN" (1), código e "Continuar" (2), PIN novo e "Continuar" (3), repetir e "Criar PIN novo" (4). Cancelar em qualquer passo: "Voltar" (1). "Apagar e recomeçar": 1 toque para o aviso e mais 2 como já definido na F3-H3.
- Foco: campo do código em TerapiaEsqueciCodigo e no erro; campo em PinNovo e PinConfirmar; faixa em Sucesso; caixa em Falha; campo ao fim da espera. No campo desligado o foco vai ao título.
- Erros, espera, "Aguarde..."/"Abrindo...", sucesso e falha em `aria-live="polite"` (região sempre no DOM, nunca `assertive`). O campo liga a região por `aria-describedby`; o campo do código liga também a ajuda e o aviso do papel.
- Cor nunca é a única informação: avisos com ⚠ e palavras; campo desligado com borda, texto cinza e frase; sucesso com ✓ e palavras.
- Textos só com `textContent`; código, PIN novo e confirmação nunca em storage, URL, título nem console; campos limpos a cada passo.
- O que NÃO mostrar: o código ou o PIN em texto aberto, quantos erros já fez, qual caractere errou, "tentativa de invasão", botão de copiar/mostrar, promessa de "código novo" (é a E2-F7-H1), frase de culpa ("você deveria ter guardado melhor"), vermelho forte, confete, contagem regressiva para apagar.
- E-ink futuro: tudo já é texto; a contagem (m:ss) troca sem animação; avisos com a palavra "Aviso" antes do texto.

### Quadros para o artefato
1 TerapiaEsqueciCodigo (celular e notebook, vazio e digitando, lado a lado); 2 TerapiaEsqueciCodigoErro (1º erro, 3º erro com "Mais 2 tentativas antes de esperar." e o erro "Não foi possível conferir agora."); 3 TerapiaEsqueciEspera (0:30, com campo desligado e "Apagar e recomeçar" ligado); 4 TerapiaEsqueciAbrindo ("Aguarde..." e "Abrindo..."); 5 TerapiaEsqueciPinNovo (com "Código conferido." e com PIN fácil recusado); 6 TerapiaEsqueciPinConfirmar (com "Os dois PINs são diferentes."); 7 TerapiaEsqueciSucesso (faixa com "o código continua o mesmo") e a variação TerapiaEsqueciSucessoEscondeu ("PIN novo criado. Entre com ele." na tela do PIN); 8 TerapiaEsqueciFalha ("Seu PIN antigo continua valendo"). O código e o PIN aparecem só como pontos.

## Aviso de limpar o navegador (E2-F3-H1)

Só texto, sem tela nova e sem dado novo. Um aviso **fixo** (sem "entendi", sem contador, sem guardar nada) em 3 lugares, vindo de uma constante só. Tom: informa, não assusta. Sem "cuidado", "perigo", "você deve", exclamação, "inviolável" nem "100% seguro". Não promete cópia pronta: diz "chega em breve" até a E2-F3-H2 existir (ela ajusta o texto).

### Textos exatos
- **Longo** (só na explicação). Título: "Se você limpar o navegador". Frase: "Sua terapia fica só neste aparelho. Se você limpar os dados do navegador, trocar de celular ou desinstalar o app, ela some. O PIN e o código de recuperação não trazem de volta. Só uma cópia em arquivo ajuda, e ela chega na próxima etapa."
- **Curto** (convite e terapia aberta): "Sua terapia fica só neste aparelho. Limpar os dados do navegador, trocar de celular ou desinstalar o app apaga tudo, e o PIN e o código não recuperam isso. Só uma cópia, que chega em breve."
- **Bloco "O código de recuperação" corrigido**: "Depois do PIN, você vai anotar um código no papel. Ele serve se você esquecer o PIN. Para trocar de celular, vale a cópia em arquivo." (a frase "ou trocar de celular" sai).
- Continua em todos os lugares onde já existe (D57): "Por enquanto, não guarde nada de verdade aqui." (e a frase longa do convite depois de apagar). Não mexe nelas.

### Onde e como aparece
1. **Explicação (TerapiaExplica)**: 5º bloco, depois de "Se perder os dois", **igual aos outros quatro** (mesmo cartão, título 18px/700, texto 16px #1F2933). Ícone de aviso ⚠ (`ICONE_AVISO`, 24px, #8A5A12) ao lado do título, só como reforço. Sem caixa extra nem cor de fundo diferente. Ordem final: o que é, PIN, código, se perder os dois, se limpar o navegador. O botão "Continuar" fica depois e não muda.
2. **Convite (TerapiaSemCofre e TerapiaApagado)**: caixa de aviso (fundo #F1EEE8, borda 1px #D9D2C7, cantos 12px, padding 16px; ⚠ #8A5A12 24px à esquerda, texto curto 16px #1F2933 à direita) **entre o texto do convite e o botão "Proteger minha terapia"**. O botão principal e "Como funciona" não mudam de lugar nem de tamanho (48px+, largura total). No TerapiaApagado (depois de apagar) o aviso é o mesmo, na mesma posição; a frase "Por enquanto, não guarde nada de verdade aqui." segue onde já está (depois do texto do convite, acima desta caixa) e não vira uma segunda caixa.
3. **Terapia aberta (TerapiaDestrancada)**: o aviso curto vira uma **faixa** (mesmo estilo da caixa, `role="status"`) no lugar da frase atual de proteção, **abaixo do título e do texto "Você entrou..."** e acima de "Trancar agora". Só uma faixa por vez: se houver a faixa ✓ de "PIN novo criado" (TerapiaEsqueciSucesso), ela fica em cima e o aviso vem **depois dela**, sem fundir os textos e sem terceira faixa. "Trancar agora" e "Ir para o Dia" seguem visíveis logo abaixo, nunca tapados. A caixa "Por enquanto, não guarde nada de verdade aqui." continua como hoje.

### Tamanhos e cor
- Texto 16px (nunca menor), linha 1.5, quebra normal; alvos 48px; botões como hoje.
- Em 360px a caixa ocupa a largura da coluna (margem 16px), o texto quebra em várias linhas e **não há rolagem horizontal**. Em 320px também. O botão principal pode descer para além da primeira tela; tudo bem, é só rolar na vertical, mas a caixa nunca fica fixa sobre o botão.
- Só tokens do guia: fundo #F1EEE8, borda #D9D2C7, ícone ⚠ #8A5A12, texto #1F2933 (contraste bom). Sem vermelho, sem negrito no texto do aviso. Sem animação.

### Foco e leitor de tela
- Explicação e convite: nada muda no foco (título da tela, como hoje). O aviso é lido na ordem do texto.
- Terapia aberta: a faixa fica sempre no DOM como `role="status"`; o foco inicial continua no título (tabindex -1), não vai ao aviso. Se a faixa ✓ de "PIN novo criado" existir, o foco inicial fica nela (como já definido) e o aviso é lido em seguida, na ordem.
- O ícone é decorativo (`aria-hidden="true"`); a palavra "Aviso" não é necessária porque o texto já diz o que acontece. Textos só com `textContent`.

### Toques
Nenhum toque novo: o aviso não é botão. Explicação: mesmos toques de hoje. Convite: "Proteger minha terapia" continua em 1 toque.

### Quadros para o artefato (atualizar os existentes)
1 **TerapiaExplica** (atualizado: 5 blocos, o 5º "Se você limpar o navegador", e o bloco do código com a frase corrigida); 2 **TerapiaSemCofre** (atualizado: caixa do aviso curto antes do botão, celular 360px e notebook); 3 **TerapiaApagado** (atualizado: convite depois de apagar, mesma caixa); 4 **TerapiaDestrancada** (atualizado: faixa do aviso curto no lugar da frase de proteção, acima de "Trancar agora"); 5 **TerapiaEsqueciSucesso** (atualizado: faixa ✓ "PIN novo criado..." em cima e o aviso curto logo depois, sem empilhar uma terceira faixa). Os demais quadros não mudam. Tela de PIN e de espera não recebem o aviso.

## Cópia da terapia: baixar e restaurar (E2-F3-H2)

Duas partes, dois PRs. Tom: o mesmo da F3-H3 e do "Esqueci o PIN": calmo, direto, sem culpa ("Tudo bem, dá para trazer de volta."). Só tokens do guia (azul #2F5D8A para ação, ⚠ #8A5A12, caixas #F1EEE8 e #E8EEF4, #F1F4F0 com ✓ para pronto, #52606D apoio, #D9D2C7 desligado). Sem vermelho, sem animação, sem som, sem confete, sem contagem de culpa. Nunca "inviolável", "100% seguro" nem "ninguém acessa". Textos só com `textContent`. Palavras: "cópia da terapia" é o arquivo `minha-terapia-...json`; "cópia dos dados" é a da tela Dia (`minha-rotina-...`). Nunca misturar as duas palavras.

### Reaproveita
Cabeçalho "Voltar" 48px + título 24px; caixa de aviso ⚠; faixa de sucesso (#F1F4F0, ✓, `role="status"`); botão principal azul; botão secundário (fundo branco, borda 2px #2F5D8A); botão destrutivo da F3-H3 (borda 2px #8A5A12, ⚠, texto #1F2933); botão desligado; campo do código com letras escondidas e a ajuda do "Esqueci o PIN"; campo de PIN da H1 (marcas, "N de 6 números"); quadro de espera; "Aguarde..." / "Abrindo...". Nada de componente novo, só uma linha de link-botão "Restaurar uma cópia" (16px, azul #2F5D8A, sublinhado, alvo 48px, à esquerda, com texto sempre).

### Parte 1: Baixar a cópia da terapia

**Onde:** só na terapia aberta pelo PIN (TerapiaDestrancada). A tela "Terapia protegida" logo após criar o PIN está trancada (o fluxo tranca depois de criar, D63): ela mantém o aviso do navegador, SEM o botão. Nunca com a terapia trancada. Ordem: título, texto, faixa(s) de aviso, **"Baixar cópia da terapia"**, "Trancar agora", "Ir para o Dia". O botão fica logo acima de "Trancar agora", 12px de espaço, no celular e no notebook empilhados (coluna de 720px). Não aparece no bloco "Meus dados" do Dia.

**Botão:** secundário (fundo branco, borda 2px #2F5D8A, texto #2F5D8A 16px/600), largura total, 48px+, ícone de seta para baixo, rótulo fixo "Baixar cópia da terapia". "Trancar agora" mantém o estilo de hoje; só ele não muda. 1 toque, sem confirmação. O foco fica no botão depois de baixar.

**Sucesso** (**TerapiaCopiaBaixada**): faixa #F1F4F0 com ✓, `role="status"`, entre o aviso do navegador e o botão. Fica até ela trancar ou sair da aba (não some sozinha: tem recado importante). Se baixar de novo, o texto é refeito (a data/nome podem mudar).
- Título 16px/700: "Cópia baixada: minha-terapia-AAAA-MM-DD.json" (dia do aparelho, ex.: minha-terapia-2026-12-19.json).
- 16px: "Confira na pasta Downloads. Ela só abre com o código de recuperação (o do papel); o PIN não abre a cópia."
- 16px: "Guarde o arquivo fora do celular, se puder: por exemplo, mande para você mesma por e-mail ou leve para o computador. Uma cópia que fica só no celular some junto com ele."
- 16px: "Cópias antigas continuam abrindo com o código antigo, mesmo que você troque de código depois."
- Na parte 1 (restaurar ainda não existe), acrescenta-se uma linha 16px #52606D: "Para devolver a cópia ao app, a restauração chega em breve." Sai na parte 2. Sem prometer que o arquivo abre (só a parte 2 prova).

**Erro** (**TerapiaCopiaBaixarErro**): no mesmo lugar da faixa, caixa ⚠ `role="status"`, 16px: "Não consegui preparar a cópia. Sua terapia continua como estava." Fixa, sem detalhe. O botão continua ligado para tentar de novo. Foco no botão.

**Foco e leitor de tela:** foco no botão após baixar ou errar; a faixa fica sempre no DOM (`role="status"`, polite) e é lida quando muda. Anel de foco 3px #2F5D8A. Enter e Espaço ativam.

**Aviso de limpar o navegador na parte 1:** o texto "chega em breve" vira: "Só uma cópia em arquivo ajuda; você já pode baixar uma aqui na terapia aberta. Para devolvê-la ao app, a restauração chega em breve." (nos três lugares: explicação, convite/apagado, terapia aberta). "Não guarde nada de verdade" continua.

### Parte 2: Restaurar uma cópia da terapia

**As três portas** (só com a terapia trancada, sem cofre ou quebrada; nunca aberta). Todas levam a **TerapiaCopiaArquivo** e o "Voltar" do primeiro passo volta à tela de onde veio.
1. **Convite sem cofre** (TerapiaSemCofre e TerapiaApagado): botão secundário "Tenho uma cópia da terapia" (48px+, largura total) logo **abaixo** de "Proteger minha terapia", acima de "Como funciona". O botão azul continua o único principal.
2. **Tela do PIN** (TerapiaEntrar, e também na espera, ligado): link-botão "Restaurar uma cópia" depois de "Esqueci o PIN" e **antes** de "Apagar e recomeçar" (que segue último e discreto). Ordem de Tab: campo, Entrar, Esqueci o PIN, Restaurar uma cópia, Apagar e recomeçar. Durante "Aguarde..."/"Abrindo..." fica desligado em cinza, sem sumir.
3. **Cofre quebrado** (TerapiaQuebrada): é a saída principal. Depois da caixa ⚠ e da frase, nova frase 16px: "Se você tem uma cópia da terapia, dá para trazê-la de volta." e botão secundário azul "Restaurar uma cópia"; abaixo, o "Apagar e recomeçar" que já existe.
4. **Tela de apagar** (TerapiaApagar1, no lugar do "chega em breve"): ver "Textos que mudam".

Telas do fluxo ficam **sem barra de abas** (como o Esqueci), só "Voltar" e o conteúdo. Coluna 720px, título 24px, botões empilhados com 12px, 320px sem cortes.

#### Quadros

**TerapiaCopiaArquivo** (passo 1, escolher). Título "Restaurar uma cópia da terapia". Texto 18px: "Tudo bem, dá para trazer sua terapia de volta." Texto 16px: "Escolha o arquivo da cópia, chamado minha-terapia-...json. Depois você vai digitar o código de recuperação do papel." Linha 16px #52606D: "Uma cópia antiga continua abrindo com o código com que foi feita." Botão principal "Escolher o arquivo" (abre o seletor, só .json; input escondido, fora do Tab). Botão secundário "Voltar". Se o seletor for fechado sem escolher, nada acontece e o foco fica no botão. Foco inicial: título. Nada de segredo na tela, nem pede o PIN.
- Se já existe terapia neste aparelho, uma linha 16px #52606D: "Você poderá conferir antes de a terapia deste aparelho ser trocada."
- Enquanto o app confere o arquivo: botão desligado "Aguarde..." (curto).

**TerapiaCopiaErroArquivo** (mesma tela, arquivo recusado, nada mudou). Caixa ⚠ no topo, `role="status"`, 16px/600, texto fixo, sem eco do arquivo, sem nome de campo; botão passa a "Escolher outro arquivo"; foco na caixa e depois no botão. Quatro textos:
- Não é cópia da terapia (inclui a cópia dos dados `minha-rotina-...`, vazio e não JSON): "Este arquivo não é uma cópia da terapia. Escolha um arquivo chamado minha-terapia-...json."
- Corrompido, de outra versão ou mexido: "Não consegui ler esta cópia. Sua terapia continua como estava. Tente outra cópia."
- Grande demais (mais de 2 MB): "Este arquivo é grande demais para ser uma cópia da terapia. Sua terapia continua como estava. Escolha outra cópia."
- (Outra versão não tem texto próprio: usa o de "Não consegui ler esta cópia".)

**TerapiaCopiaCodigo** (passo 2). Título "Digite o código de recuperação". Ordem (e do Tab): caixa de apoio #F1F4F0 com ✓ "Arquivo conferido." ; texto 18px "Agora digite o código de recuperação que você anotou no papel."; rótulo "Código de recuperação" e campo **com letras escondidas** (igual ao do Esqueci: `type="password"`, 56px, monospace 22px, `maxlength="40"`, `autocomplete="off"`, `autocorrect="off"`, `autocapitalize="off"`, `spellcheck="false"`, sem `name`, sem `<form>`, sem mostrar, sem copiar/colar especial); ajuda 16px #52606D (`aria-describedby`): "O código tem 24 caracteres (letras e números). Pode digitar com ou sem espaços e hífens, em maiúsculas ou minúsculas. As letras ficam escondidas enquanto você digita."; caixa ⚠: "Quem tem o código e o arquivo abre a terapia. Guarde os dois em lugares diferentes."; "Continuar" (principal); "Voltar" (secundário; volta ao passo 1 e **descarta o arquivo e o código da memória**). Foco inicial: campo. Enter = Continuar. Sem "Apagar e recomeçar" aqui.
- Erro (**TerapiaCopiaCodigoErro**): caixa ⚠ `role="status"` no topo: "Esse código não confere. Confira o papel e tente de novo." Única e fixa (código errado, vazio, curto, longo ou com letra fora do alfabeto; os fora do formato não contam no freio, e a tela não diz isso). Campo limpo, borda 2px #8A5A12 até a próxima tecla, foco nele. Do 3º ao 4º erro seguido (freio único com PIN e Esqueci): segunda linha na caixa "Mais 2 tentativas antes de esperar." / "Mais 1 tentativa antes de esperar." Sem número de erros feitos. Outro erro do cofre (não conta): "Não foi possível conferir agora. Tente de novo."
- Espera (**TerapiaCopiaEspera**): o mesmo quadro do Esqueci: caixa #E8EEF4 "Muitas tentativas. Tente de novo em 0:30." (m:ss, 24px/700), "Isso é só uma pausa. Sua terapia está protegida e nada foi apagado." Campo e "Continuar" desligados; "Voltar" ligado. Ao chegar a 0:00: "Pode tentar de novo." e foco no campo. Leitor: "Muitas tentativas. Tente de novo em 30 segundos." (nunca segundo a segundo). Recarregar continua do ponto certo. O código digitado durante a pausa não vale.
- **TerapiaCopiaAbrindo**: "Continuar" desligado com "Aguarde..." e, depois de ~1 s, "Abrindo..."; campo e "Voltar" desligados; `aria-live="polite"`. Android Voltar não faz nada.

**TerapiaCopiaSubstituir** (passo 3, **só se já existe terapia neste aparelho**, aberta pelo PIN, trancada ou quebrada; sem terapia aqui este passo não existe e o fluxo vai direto ao PIN novo). Título "Trocar a terapia deste aparelho?". Sem barra de abas. Ordem:
- Caixa ⚠ 16px/600: "Isto troca a terapia que está neste aparelho pela da cópia de DD/MM/AAAA. O que foi escrito depois dessa data e não está na cópia some. Não dá para desfazer." (a data é a do arquivo, como no exemplo "cópia de 19/12/2026").
- Linha 16px #52606D: "Seu PIN de agora deixa de abrir. Você vai criar um PIN novo no próximo passo." (se for cofre quebrado, no lugar: "A terapia guardada aqui não abre. A cópia de segurança que o app guarda dela só é apagada depois que tudo der certo.")
- Botão principal azul **"Cancelar"** (recebe o foco inicial; é o seguro). Botão destrutivo "⚠ Trocar pela cópia" (borda 2px #8A5A12, nunca azul preenchido, nunca vermelho). O texto repete a consequência; nunca "Sim" ou "OK".
- "Cancelar" = Esc = Android Voltar = descarta arquivo e código e volta à tela de origem, sem mudar nada. O "Voltar" do cabeçalho volta a pedir o código (descarta o código).
- O app não mostra nada da terapia atual nem compara (só a data da cópia).

**TerapiaCopiaPinNovo** (passo 4). Título "Escolha um PIN novo". Caixa #F1F4F0 com ✓: "Código conferido. Agora escolha um PIN novo." Texto 16px: "Este PIN vai abrir a terapia da cópia neste aparelho. Use 6 números que você lembre, mas que outra pessoa não adivinhe." Rótulo "PIN novo de 6 números" e campo de PIN da H1. Botão "Continuar". Mesmas mensagens da H1/Esqueci (`role="status"`, ⚠, campo limpo, foco nele): "O PIN precisa ter 6 números." / "Use só números, sem letras nem espaços." / PIN fácil: "Esse PIN é fácil de adivinhar (como 123456 ou 000000). Escolha outro, com números menos em sequência ou repetidos." "Voltar" do cabeçalho volta ao código **descartando-o** (e o arquivo segue em memória só se não houver passo de substituição; na dúvida, volta ao passo do arquivo). Foco inicial: campo.

**TerapiaCopiaPinConfirmar** (passo 5). Título "Digite o PIN novo de novo". Texto "Só para ter certeza." Rótulo "Repita o PIN novo", campo de PIN. Botão principal "Restaurar a terapia". Erro: "Os dois PINs são diferentes. Tente de novo." Ao tocar: "Aguarde..." e depois "Abrindo..." (campo e "Voltar" desligados). Se o código deixar de conferir nesse instante (outra aba mudou o freio), volta a TerapiaCopiaCodigoErro e conta no freio. Foco inicial: campo.

**TerapiaCopiaSucesso** (a terapia abre sozinha). TerapiaDestrancada com **faixa no topo** (#F1F4F0, ✓, `role="status"`):
- Título 16px/700: "Terapia restaurada da cópia de DD/MM/AAAA."
- 16px: "Seu PIN novo já vale. Vale o código de recuperação desta cópia."
- 16px: "Se você trocou de código depois dessa cópia, guarde o papel certo."
- 16px: "Se o código de recuperação vazou, apague as cópias antigas que você guardou." (4ª linha, pedida pelo `seguranca` e pela D64.)
Depois, o aviso do navegador (faixa, só uma por vez, sem fundir) e os botões "Baixar cópia da terapia", "Trancar agora", "Ir para o Dia". Foco inicial: a faixa; depois Tab em "Baixar cópia da terapia". A faixa fica até ela trancar. Sem confete. O PIN antigo (se havia cofre) não abre mais. Variação **TerapiaCopiaSucessoEscondeu** (escondeu o app durante a gravação): o PIN novo vale, a terapia tranca e a tela do PIN mostra faixa ✓ `role="status"`: "Terapia restaurada. Entre com o PIN novo." Foco no campo.

**TerapiaCopiaFalha** (falha ao gravar). Mesma tela do passo 5, campo limpo. Caixa ⚠ `role="status"`, 16px/600: "Não consegui guardar a terapia. O que estava no aparelho continua como estava. Libere espaço e tente de novo." Botão principal "Tentar de novo" (repete com o PIN novo ainda em memória; se já descartado, volta a pedir o PIN); secundário "Voltar" (volta à tela de origem, descartando tudo). Sem detalhe técnico. Foco inicial: a caixa, depois "Tentar de novo". Quando não havia terapia aqui, a frase "O que estava no aparelho continua como estava." continua verdadeira e fica igual.

#### Voltar, Esc, esconder o app, tempo
- Esc, Voltar do Android e gesto recuam um passo: PIN (confirmar → novo → código → arquivo → tela de origem). Sem folha de pergunta. Durante "Aguarde..." não fazem nada. Depois do código certo, voltar descarta o código.
- Nada secreto fica na memória no passo do arquivo; por isso **abrir o seletor de arquivos do celular não descarta nada** (ele pode esconder o app). A partir do código: esconder o app, trocar de aba ou **2 minutos parada** descarta arquivo, código, PIN novo e confirmação e volta à tela de origem, sem faixa de recado (nada foi alterado). O app antigo continua como estava.
- Se outra aba puser a espera no meio do caminho, descarta tudo e vira TerapiaCopiaEspera.

#### Textos que mudam (busca por texto no código, o `qa` confere)
- **Aviso de limpar o navegador (curto, no convite e na terapia aberta):** "Sua terapia fica só neste aparelho. Limpar os dados do navegador, trocar de celular ou desinstalar o app apaga tudo, e o PIN e o código não recuperam isso. Só uma cópia em arquivo ajuda: baixe uma na terapia aberta e, para devolvê-la, use Restaurar uma cópia com o código de recuperação."
- **Longo (explicação):** a mesma frase final trocada: "...Só uma cópia em arquivo ajuda: baixe uma na terapia aberta e, para devolvê-la, use Restaurar uma cópia com o código de recuperação." (substitui "e ela chega na próxima etapa").
- **Bloco "O código de recuperação":** "Depois do PIN, você vai anotar um código no papel. Ele serve para esquecer o PIN e para abrir uma cópia da terapia em outro aparelho." (sai "Para trocar de celular, vale a cópia em arquivo").
- **FRASE_COPIA (TerapiaApagar1):** "Se você tiver uma cópia da terapia, guarde-a antes de apagar." Logo abaixo, 16px #52606D: "Uma cópia antiga continua abrindo com o código antigo, mesmo depois de apagar aqui." e o link-botão **"Restaurar uma cópia"** (para quem quer trazer a cópia em vez de apagar); o "Voltar" da restauração leva de volta ao passo 1. Os botões "Não apagar" (azul, foco inicial) e "Continuar" não mudam. O bloco "Não será apagado" continua com a cópia em arquivo.
- **TerapiaApagado (sucesso do apagar):** linha 16px passa a "A nova terapia terá PIN e código de recuperação novos. Os antigos deixam de valer para ela; uma cópia em arquivo antiga continua abrindo com o código antigo." O convite abaixo ganha "Tenho uma cópia da terapia".
- **Textos de apagar soltos:** reunidos em `TEXTOS_APAGAR` (frase de cópia, frase de cópia antiga, rótulo do botão de restaurar).
- **"Terapia protegida" (logo após criar o PIN):** "Sua terapia agora está protegida por PIN e criptografia no aparelho." Sai "Registrar o dia chega nas próximas etapas. Por enquanto, não guarde nada de verdade aqui." (o resto da tela não muda; não ganha o botão "Baixar cópia da terapia", porque está trancada, D63).
- **Sai nos 3 lugares (terapia-entrar, terapia, fluxo-apagar) e também a frase longa do convite depois de apagar:** "Por enquanto, não guarde nada de verdade aqui." e variações ("ainda não guarde", "de teste"). Só na parte 2, e só com as quatro histórias anteriores mergeadas (D57). Onde era caixa própria, a caixa some e o aviso do navegador fica sozinho.
- **Terapia trancada** ("Terapia protegida" na tela do PIN): nada muda além do link novo.

### Tamanhos, foco e leitor de tela
- Texto mínimo 16px (títulos 24px; frases de acolhimento 18px; contagem 24px/700). Alvos 48px (links incluídos), largura total. Coluna 720px, margem 16px. **360px e 320px: sem rolagem lateral**, botões empilhados, o texto quebra; "Escolher o arquivo", "Continuar", "Cancelar" e "Trocar pela cópia" ficam no fim com `padding-bottom: env(safe-area-inset-bottom)`. Sem animação.
- Foco inicial: título no passo do arquivo; campo nos passos do código e do PIN; "Cancelar" na substituição; caixa na falha e no erro do arquivo; faixa no sucesso; botão "Baixar cópia da terapia" depois de baixar. Anel 3px #2F5D8A. Enter e Espaço ativam.
- Região `aria-live="polite"` sempre no DOM (nunca `assertive`) para: faixa de baixar, erro de baixar, erros do arquivo, do código e do PIN, espera, "Aguarde..."/"Abrindo...", falha e sucesso. Campo do código liga ajuda e aviso por `aria-describedby`. O título da substituição liga a caixa ⚠ por `aria-describedby`, para o leitor não perder o aviso.
- Cor nunca é a única informação: avisos com ⚠ e palavras; sucesso com ✓ e palavras; campo desligado com borda, texto cinza e frase; destrutivo com borda, ⚠ e palavra.

### Toques
- Baixar: 1 toque. Restaurar sem terapia aqui: porta (1), Escolher o arquivo e o arquivo (2), código e Continuar (3), PIN novo e Continuar (4), repetir e "Restaurar a terapia" (5). Com terapia aqui: um a mais ("Trocar pela cópia"), 6. Cancelar ou voltar: 1 toque em qualquer passo.

### O que NÃO mostrar
O código ou o PIN em texto aberto (só pontos; o artefato mostra só pontos); botão de mostrar/copiar; o conteúdo do arquivo, seu nome de campo, tamanho exato ou qualquer trecho dele; o nome do arquivo escolhido nas telas de erro; nada da terapia atual (nem tamanho nem data) além da frase da substituição; quantos erros já fez, qual caractere errou; "tentativa de invasão"; promessa de "código novo" (é a E2-F7-H1); "100% seguro", "inviolável"; frase de culpa ("você deveria ter feito cópia"); vermelho forte, confete, contagem regressiva; "Sim/OK" no botão de trocar.

### E-ink futuro
Tudo já é texto; botão destrutivo vira só borda grossa preta com "Trocar pela cópia"; avisos com a palavra "Aviso" antes do texto; a contagem troca sem animação.

### Quadros para o artefato
**Novos (parte 1):** 1 **TerapiaCopiaBaixada** (terapia aberta com o aviso, a faixa ✓ do arquivo e os botões, celular 360px e notebook); 2 **TerapiaCopiaBaixarErro** ("Não consegui preparar a cópia...").
**Novos (parte 2):** 3 **TerapiaCopiaArquivo** (sem terapia aqui e com a linha de conferir); 4 **TerapiaCopiaErroArquivo** (os três textos, lado a lado); 5 **TerapiaCopiaCodigo** (vazio e digitando em pontos); 6 **TerapiaCopiaCodigoErro** (1º erro e 3º com "Mais 2 tentativas antes de esperar."); 7 **TerapiaCopiaEspera** (0:30); 8 **TerapiaCopiaAbrindo** ("Aguarde..." e "Abrindo..."); 9 **TerapiaCopiaSubstituir** (terapia existente e a variação de cofre quebrado); 10 **TerapiaCopiaPinNovo** (com PIN fácil recusado); 11 **TerapiaCopiaPinConfirmar** (com "Os dois PINs são diferentes."); 12 **TerapiaCopiaSucesso** e a variação **TerapiaCopiaSucessoEscondeu**; 13 **TerapiaCopiaFalha**.
**Atualizados:** **TerapiaDestrancada** e **Terapia protegida** (botão "Baixar cópia da terapia", sem "Por enquanto..." na parte 2); **TerapiaSemCofre** e **TerapiaApagado** (botão "Tenho uma cópia da terapia", aviso novo, sem "Por enquanto..."); **TerapiaEntrar** e **TerapiaEspera** (link "Restaurar uma cópia"); **TerapiaQuebrada** (botão "Restaurar uma cópia"); **TerapiaApagar1** (FRASE_COPIA nova, aviso de cópia antiga e link) e **TerapiaApagado**; **TerapiaExplica** (aviso longo e bloco do código); **TerapiaEsqueciSucesso** (sem "Por enquanto..." e com o botão de baixar). O código e o PIN aparecem só como pontos. Na parte 1 só entram os quadros 1 e 2, a atualização de TerapiaDestrancada/Terapia protegida e a do aviso com "a restauração chega em breve".

## Trocar o PIN (E2-F2-H4, D45, D60)

Tom: o mesmo do "Esqueci o PIN": calmo, sem culpa e sem susto. Trocar o PIN é um cuidado normal, não um alarme. Só tokens do guia (azul #2F5D8A para ação, ⚠ #8A5A12, #F1F4F0 com ✓ para pronto, #E8EEF4 espera, #52606D apoio, #D9D2C7 desligado). Sem vermelho, sem animação, sem confete. Nunca "inviolável", "ninguém acessa" nem "criptografia forte". Em nenhum quadro aparece PIN em texto aberto, só pontos. Só celular (360 px, sem cortes até 320 px) e notebook (coluna de 720 px), padrão D23, sem versão tablet à parte.

### Reaproveita (nada de componente novo)
Cabeçalho "Voltar" 48 px + título 24 px; campo de PIN (`criarCampoPin`: marcas, "N de 6 números", pontos); caixa ⚠ `role="status"`; faixa de sucesso #F1F4F0 com ✓; quadro de espera da H2; botões principal, secundário e desligado; "Aguarde..." / "Abrindo...". Telas do fluxo **sem barra de abas**, só "Voltar" e o conteúdo. Mensagens de PIN fácil e "Os dois PINs são diferentes" são as de `MENSAGENS_PIN` (H1), sem texto duplicado.

### Onde fica o botão
Na terapia aberta (TerapiaDestrancada), **"Trocar o PIN"** é botão secundário (fundo branco, borda 2px #2F5D8A, texto #2F5D8A 16px/600, largura total, 48 px+, sem ícone, rótulo fixo). Ordem: título, texto, faixa(s), "Baixar cópia da terapia", **"Trocar o PIN"**, "Trancar agora", "Ir para o Dia"; 12 px entre botões, empilhados no celular e no notebook. Só uma faixa de recado por vez (a mais nova substitui a anterior). Não aparece na terapia trancada, na tela do PIN, na espera nem no cofre quebrado. 1 toque abre o passo 1. Ao voltar à terapia, o foco fica no botão "Trocar o PIN".

### Quadros (9)
Título de todos os passos: "Trocar o PIN". Foco inicial sempre no campo (menos em Falha e Sucesso).

**1. TrocarPinAtual** (PIN atual). Texto 18px: "Para trocar, digite o PIN que você usa hoje." Rótulo "PIN atual" e campo de PIN. Linha 16px #52606D: "Seu código de recuperação não muda e continua abrindo a terapia." Botão principal "Continuar" (ligado, a menos que haja espera ou "Aguarde..."); secundário "Voltar" (volta à terapia aberta, sem trocar nada). Campo vazio, curto ou com letra: mensagem fixa "O PIN precisa ter 6 números." (e "Use só números, sem letras nem espaços."), campo limpo, foco nele, **não conta no freio**. Enter = Continuar.
- **PIN atual errado** (TrocarPinAtualErro): caixa ⚠ no topo da coluna, `role="status"`: "Esse PIN não confere. Tente de novo." Única e fixa. Campo limpo, borda 2px #8A5A12 até a próxima tecla, foco nele. Só do 3º ao 4º erro seguido (freio único com PIN e código), 2ª linha na caixa: "Mais 2 tentativas antes de esperar." / "Mais 1 tentativa antes de esperar." Sem número de erros feitos. Aqui o PIN atual só é conferido na gravação (passo 3); ver "Quando o PIN atual é conferido".

**2. TrocarPinNovo**. Rótulo "PIN novo de 6 números", campo de PIN, texto 16px: "Use 6 números que você lembre, mas que outra pessoa não adivinhe." "Continuar" principal; "Voltar" do cabeçalho volta ao passo 1 **descartando o PIN novo** (o PIN atual também sai da memória: ela digita de novo). Erros (`role="status"`, ⚠, campo limpo, foco nele): "O PIN precisa ter 6 números." / "Use só números, sem letras nem espaços." / PIN fácil: "Esse PIN é fácil de adivinhar (como 123456 ou 000000). Escolha outro, com números menos em sequência ou repetidos." / **igual ao atual** (TrocarPinIgual): "Escolha um PIN diferente do atual." Nenhum conta no freio, nada é gravado.

**3. TrocarPinConfirmar**. Texto "Só para ter certeza." Rótulo "Repita o PIN novo", campo de PIN. Botão principal **"Trocar o PIN"** (o mesmo nome do botão de entrada, para ela saber o que acontece). Erro: "Os dois PINs são diferentes. Tente de novo." (campo limpo, foco nele). "Voltar" leva ao PIN novo com os dois campos vazios.

### Quando o PIN atual é conferido
O cofre só confere o PIN atual ao gravar. Por isso o erro "Esse PIN não confere" aparece no **passo 3**, ao tocar "Trocar o PIN": a tela volta ao **passo 1** (TrocarPinAtualErro) com tudo limpo e o PIN novo descartado, e conta no freio. O texto do passo 1 não promete conferir antes. Isso evita duas gravações e não muda nada para o `frontend` além de o erro vir do `trocarPin`.

**4. TrocarPinEspera** (reaproveita TerapiaEspera da H2). Caixa #E8EEF4 com ⚠ ou relógio: "Muitas tentativas. Tente de novo em 0:30." (m:ss 24px/700, algarismos tabulares; esperas de 0:30, 1:00, 5:00, 15:00). Texto 16px: "Isso é só uma pausa. Sua terapia está protegida e nada foi apagado." Campo e "Continuar" **desligados** (fundo #D9D2C7, texto #52606D, borda 2px #52606D, sem foco). "Voltar" ligado. Ao chegar a 0:00: "Pode tentar de novo." e foco no campo. Leitor de tela: "Muitas tentativas. Tente de novo em 30 segundos." (nunca segundo a segundo). Se outra aba puser a espera no meio do caminho, tudo é descartado e a tela vira esta (também logo antes de gravar). Recarregar continua a contagem. Sem "Apagar e recomeçar" nesta tela (a terapia está aberta e nada se perde).

**5. TrocarPinAguarde**. No passo 3, "Trocar o PIN" vira desligado "Aguarde..." e, passando de ~1 s, "Abrindo..." (D52). Campo, "Voltar" e "Continuar" desligados (texto cinza, sem sumir); `aria-live="polite"`. Sem barra, sem animação. Toque duplo e Enter repetido não fazem nada (uma só chamada). Android Voltar e Esc não fazem nada.

**6. TrocarPinFalha**. Mesma tela do passo 3, campo limpo. Caixa ⚠ `role="status"`, 16px/600: "Não foi possível trocar o PIN. Seu PIN atual continua valendo e nada foi apagado." Botão principal "Tentar de novo" (repete com o PIN novo ainda em memória; se já foi descartado, volta ao passo 1); secundário "Voltar" (volta à terapia aberta, descartando tudo). Foco inicial: a caixa, depois "Tentar de novo". Sem detalhe, sem código de erro. Não conta no freio. Tipo de fechadura que não seja `pin6` usa a mensagem fixa "Não foi possível trocar o PIN agora." com só "Voltar".

**7. TrocarPinSucesso** (a terapia continua aberta). TerapiaDestrancada com **faixa no topo** (#F1F4F0, ✓, `role="status"`, lida pelo leitor de tela): título 16px/700 "PIN trocado. Sua terapia continua aberta." e 16px: "Seu código de recuperação continua o mesmo." Sem confete, sem prometer código novo (é a E2-F7-H1). Foco inicial: a faixa; depois Tab em "Baixar cópia da terapia". A faixa fica até ela trancar ou sair da aba. O bloqueio por tempo continua.

**8b. TrocarPinNaoTrocou** (o cofre trancou ANTES de gravar). Nada foi trocado. Tela do PIN com faixa de cadeado: "A terapia foi trancada antes de trocar o PIN. Seu PIN continua o mesmo. Digite-o para entrar." (recado `pin-nao-trocado`).

**8. TrocarPinSucessoTrancou** (aba defasada, cofre trancou no meio ou ela escondeu o app durante "Aguarde..."). O PIN novo valeu. A tela vai à do PIN (TerapiaEntrar) com faixa ✓ `role="status"`: "PIN trocado. Entre com o PIN novo." Foco no campo do PIN. Nunca mostra terapia aberta por trás.

**9. Guarda-voltar** (sem quadro próprio, descrito abaixo).

### Voltar, Esc, esconder o app
- Esc, Voltar do Android e gesto recuam um passo: confirmar para PIN novo (descarta o PIN novo); PIN novo para PIN atual; PIN atual para a terapia aberta. Nunca saem da aba. Durante "Aguarde..." não fazem nada. Sem folha de pergunta (só se perde o que ela digitou). Usa `guarda-voltar.js`.
- Esconder o app ou trocar de aba descarta PIN atual, novo e confirmação. Ao voltar vale o que o cofre disser: aberta, volta à terapia aberta, sem faixa (nada foi alterado); trancada pelo tempo, tela do PIN sem faixa.

### Toques e acessibilidade
- Toques: "Trocar o PIN" (1), PIN atual e "Continuar" (2), PIN novo e "Continuar" (3), repetir e "Trocar o PIN" (4). Cancelar em qualquer passo: "Voltar" (1).
- Alvos 48 px, largura total, texto mínimo 16px, botões empilhados com 12 px, no celular o botão do passo fica no fim com `padding-bottom: env(safe-area-inset-bottom)`. Anel de foco 3px #2F5D8A. Enter e Espaço ativam.
- Campos: `type="password"`, `inputmode="numeric"`, `autocomplete="off"`, rótulo real (não só placeholder), sem `name`, sem `<form>`. Região `aria-live="polite"` sempre no DOM (nunca `assertive`) para erros, espera, "Aguarde...", falha e sucesso; o campo liga a região por `aria-describedby`.
- Foco: campo em cada passo e depois de cada erro; caixa em Falha; faixa em Sucesso; botão "Trocar o PIN" ao voltar à terapia; campo ao fim da espera.
- Cor nunca é a única informação: ⚠ e palavras nos avisos, ✓ e palavras no sucesso, campo desligado com borda, texto cinza e frase.
- Textos só com `textContent`. PIN atual, novo e confirmação nunca em storage, URL, título nem console; campos limpos a cada passo.
- Texto novo: título da falha da restauração (dívida do PR 71) passa a "Não foi possível restaurar a cópia", com o mesmo corpo.
- O que NÃO mostrar: PIN em texto aberto, botão de mostrar, quantos erros já fez, "tentativa de invasão", culpa ("você devia ter trocado antes"), vermelho forte, contagem regressiva.
- E-ink futuro: tudo já é texto; avisos com a palavra "Aviso" antes do texto; contagem troca sem animação.

### Quadros para o artefato
1 **TerapiaDestrancada atualizada** (botão "Trocar o PIN" entre "Baixar cópia da terapia" e "Trancar agora"; celular 360 px e notebook); 2 **TrocarPinAtual** (vazio, digitando e erro "Esse PIN não confere." com e sem "Mais 2 tentativas antes de esperar."); 3 **TrocarPinNovo** (com PIN fácil recusado e "Escolha um PIN diferente do atual."); 4 **TrocarPinConfirmar** (com "Os dois PINs são diferentes."); 5 **TrocarPinEspera** (0:30); 6 **TrocarPinAguarde** ("Aguarde..." e "Abrindo..."); 7 **TrocarPinFalha**; 8 **TrocarPinSucesso**; 9 **TrocarPinSucessoTrancou** (faixa na tela do PIN). Sempre só pontos no lugar do PIN.

## Registrar o humor do dia (E2-F4-H1, D23, D43, D44, D69; decisões da PO de 26/12)

Primeiro registro real da terapia. Tom: calmo, sem pressão. Sem vermelho, sem verde-alegre/vermelho-triste nas carinhas, sem sequência, sem "dias seguidos", sem "você ainda não registrou", sem lembrete e sem gráfico. Só tokens do guia (azul #2F5D8A, ⚠ #8A5A12, #3B6B4F e #F1F4F0 para guardado, #E8EEF4 e #F1EEE8 caixas, #52606D apoio, #D9D2C7 desligado). Só celular (360 px, sem cortes até 320) e notebook (coluna de 720), sem versão tablet. Nenhuma tela nova: tudo é um cartão dentro da TerapiaDestrancada, mais uma folha de confirmação (a `perguntar` já existente). Textos só com `textContent`; o humor nunca aparece na tela do PIN, em título, URL ou console (D44).

### Decisão: dois passos (tocar marca, "Guardar" grava)
Escolhido o de dois passos, como o `produto` recomendou. Motivos: (1) é um dado íntimo e a carinha é um alvo grande, fácil de tocar sem querer; marcar e conferir antes de gravar evita registro errado; (2) ela pode trocar a nota até a meia-noite, e o mesmo gesto serve para registrar e para trocar; (3) existe de verdade o estado "pendente", que as regras de trancar (D43) exigem testar. Custo: 2 toques (carinha + Guardar) contra 1; é pouco para o que se ganha. O pendente fica só em memória (`{ dia, humor }` ou `null`), nunca em storage.

### Posição na terapia aberta
Ordem na TerapiaDestrancada: título; faixa de recado (só uma por vez, como já definido); **cartão do humor**; aviso do navegador; "Baixar cópia da terapia"; "Trocar o PIN"; "Trancar agora"; "Ir para o Dia". A linha "Você entrou. Registrar o dia chega nas próximas etapas." sai (deixou de ser verdade): fica só "Você entrou." (16px). Foco inicial continua no título; o cartão só recebe foco depois de uma ação dela.

### O cartão "Como você se sentiu hoje?"
Cartão branco, borda 1px #D9D2C7, cantos 12px, padding 16px (12px na largura 360 ou menos, para caber as 5 carinhas). Dentro, de cima para baixo: pergunta 18px/700 "Como você se sentiu hoje?"; data por extenso 16px #52606D ("Sábado, 26 de dezembro", o dia do aparelho; sem o ano quando é o ano corrente, D32); linha de estado (muda por estado); as 5 carinhas; faixa/caixa de mensagem (quando houver); botões. Faixa e linha de estado ficam sempre no DOM com `role="status"` (polite).

**Carinha** (botão de rádio): alvo mínimo 52 x 96 px (nunca menos de 48), 5 lado a lado no celular (largura útil 264 px em 320, 304 px em 360), sem rolagem lateral. Conteúdo, de cima para baixo: desenho 32 px (linhas pretas #1F2933 sobre branco, sem cor de pele, sem amarelo/vermelho/verde); número 16px/700; palavra 14px/600 (exceção do guia para rótulo com ícone; no notebook 16px). A carinha nunca fica sozinha: sempre número + palavra. Palavras: 1 Muito mal, 2 Mal, 3 Mais ou menos, 4 Bem, 5 Muito bem (quebram em 2 linhas, sem cortar). Desenhos diferem pela boca e pelas sobrancelhas (não pela cor): 1 boca bem curvada para baixo e sobrancelhas inclinadas; 2 curva leve para baixo; 3 reta; 4 curva leve para cima; 5 sorriso aberto. No notebook: 5 colunas iguais na coluna de 720, desenho 40 px.
- Nada marcado: borda 1px #D9D2C7, fundo branco.
- **Marcada, ainda não guardada (pendente):** borda tracejada 3px #2F5D8A, fundo #E8EEF4, palavra em negrito 700. O tracejado, o texto da linha de estado e o botão "Guardar" dizem que ainda não está guardada.
- **Guardada:** borda contínua 3px #3B6B4F, fundo #F1F4F0 e selo ✓ no canto, palavra em 700.
- Foco: anel 3px #2F5D8A com 2px de respiro. Desligada (durante "Guardando..."): borda e texto #52606D, sem toque.

### Estados (quadros)

**1. HumorVazio** (nenhum humor hoje, nada marcado). Linha de estado 16px #52606D: "Toque na carinha que mais combina com hoje." Carinhas sem marca. Botão principal "Guardar" **desligado** (#D9D2C7, texto #52606D) com a frase "Marque uma carinha para guardar." logo acima (16px #52606D, sem ser erro). Cartão sem botão "Tirar". Toques: 0 para ver.

**2. HumorPendente** (marcou, não guardou). Linha de estado com ícone de lápis ou círculo vazio (não só cor): "Marcado: 4 (Bem). Ainda não guardado." (`role="status"`). Carinha 4 em tracejado azul. "Guardar" ligado (azul, 48px+, largura total). Ela pode tocar em outra carinha para corrigir (troca a marcada, sem custo). Sem "Cancelar" quando não há humor guardado (basta não guardar). Tocar na mesma carinha de novo não desmarca. Toques até guardar: 2.

**3. HumorGuardando.** "Guardar" vira desligado "Guardando..." (`aria-live="polite"`); carinhas desligadas; a marcada continua tracejada (o pendente só some quando a gravação dá certo). Dura pouco, sem barra, sem animação. Toque duplo não faz nada (uma só gravação).

**4. HumorGuardado** (cartão #F1F4F0). Linha de estado 18px/700 com ✓ e a carinha pequena: "Humor de hoje: 4 (Bem)". Depois 16px: a data por extenso (já na parte de cima do cartão) e "Guardado só neste aparelho" com ✓. Linha 16px #52606D: "Quer trocar? Toque em outra carinha até a meia-noite." A carinha guardada tem borda verde e ✓. Sem botão "Guardar" (some). Link-botão "Tirar o humor de hoje" (16px, azul #2F5D8A, sublinhado, alvo 48px, à esquerda, sem cor de alerta), no fim do cartão. O foco vai à linha de estado (tabindex -1) depois de guardar e o leitor diz "Humor de hoje guardado: 4, Bem. Guardado só neste aparelho." Sem lista de dias, sem gráfico, sem "dias seguidos".

**5. HumorTrocando** (já havia humor guardado e ela tocou em outra carinha). Igual ao quadro 2, mas a carinha guardada mantém só o selo ✓ (sem borda verde) e a nova fica tracejada. Linha de estado: "Marcado: 3 (Mais ou menos). Ainda não guardado. Guardado até agora: 4 (Bem)." Botões: principal "Guardar a troca" e secundário "Deixar como estava" (borda 2px #2F5D8A; volta à carinha guardada, sem gravar, 1 toque). "Tirar o humor de hoje" fica escondido enquanto há troca pendente. Ao guardar: volta ao quadro 4 com a nova nota (só um registro por dia; nenhum segundo registro).

**6. HumorTirarConfirmar** (folha `perguntar`, mesma da terapia). Título "Tirar o humor de hoje?". Texto 16px: "O humor de hoje (4, Bem) será apagado deste aparelho. Os outros dias não mudam. Você pode marcar de novo depois." Botões: principal azul **"Manter o humor"** (foco inicial; é o seguro) e destrutivo "⚠ Tirar o humor de hoje" (borda 2px #8A5A12, texto #1F2933, nunca azul preenchido nem vermelho; repete a consequência, nunca "Sim"/"OK"). Esc, Voltar do Android e "Manter o humor" fecham sem mudar nada. Ao confirmar: "Tirando..." desligado e, no sucesso, o cartão volta ao quadro 1 com faixa ✓ #F1F4F0 `role="status"`: "O humor de hoje foi tirado." Foco na linha de estado. Toques: 2 (Tirar, confirmar).
- **HumorTirarFalha:** caixa ⚠ no cartão: "Não foi possível tirar o humor. Ele continua guardado." Botão principal "Tentar de novo", secundário "Manter o humor". Sem detalhe técnico.
- Se o cofre mudou/trancou ao tirar: tranca e a tela do PIN usa o recado genérico de trancada por outra aba (`trancada-outra-aba`), sem frase sobre humor: não havia nada marcado por guardar, e o humor de hoje continua como estava. O R4 vale só para humor marcado e não guardado.

**7. HumorFalhaGuardar** (a gravação falhou, cofre ainda válido). Caixa ⚠ `role="status"` no cartão, acima do botão, 16px/600: "Não foi possível guardar o humor. A nota que você marcou continua aqui." A carinha marcada continua tracejada (nada é apagado da tela; o pendente continua em memória). Botão principal "Tentar de novo" (repete a mesma gravação); sem outro botão (ela ainda pode trocar de carinha). Foco na caixa, depois no botão. Não conta no freio e não promete nada. Se a segunda tentativa (fusão do `conflito-gravacao`) também falhar, é este mesmo quadro: "não foi guardado, tente de novo".

**HumorBloqueado** (não dá para ler). Linha de estado com ⚠, carinhas desligadas, nada é gravado nem apagado. Dois textos:
- dado ilegível ou de versão mais nova: "Não foi possível ler o humor guardado neste aparelho. Nada foi apagado." (sem botão);
- falha ao abrir: "Não foi possível abrir o humor de hoje agora." (botão "Tentar de novo").

**8. HumorOutraAba** (conflito no mesmo dia; vale o escolhido agora). Depois de guardar, o cartão vai ao quadro 4 e ganha uma caixa #E8EEF4 com ⚠ ou "i" (ícone + palavras, `role="status"`): "Em outra aba este dia estava como 2 (Mal). Ficou o que você escolheu agora: 4 (Bem)." Fica até ela trocar de carinha, trancar ou sair da aba; sem botão. Quando o outro valor é igual ao escolhido ou não há conflito no mesmo dia, nenhum aviso (outros dias gravados lá ficam e não se mostram).

### Trancar com humor ainda não guardado (recados na tela do PIN)
Todos aparecem na TerapiaEntrar, em faixa `role="status"` (polite), acima do campo, sem nunca mostrar a nota, e somem quando ela digita ou entra. O conteúdo da terapia já saiu da tela antes. A palavra "não" fica em 600 nos recados R3 e R4 (ênfase por peso e por ⚠, nunca só por cor); o texto visível usa "não foi guardado" em minúsculas, que é o que o teste busca. Sem culpa, sem "você esqueceu".
- **Sem humor marcado e não guardado:** tranca direto, sem nenhuma frase sobre humor (recados de sempre).
- **R1, por tempo ou ao esconder o app, gravou (✓ cadeado):** "A terapia foi trancada. O humor que você tinha marcado foi guardado." e abaixo a linha de sempre: "Ela tranca sozinha depois de um tempo sem usar ou quando você fica um tempo fora do app. Digite o PIN para entrar."
- **R2, pelo botão "Trancar agora", gravou (✓):** "A terapia foi trancada. O humor que você marcou foi guardado." (única vez em que "Trancar agora" deixa recado: antes não deixava, porque nada se perdia).
- **R3, não gravou (tempo, esconder, ou "Trancar mesmo assim") (⚠):** "A terapia foi trancada. O humor que você marcou não foi guardado. Depois de entrar, marque de novo."
- **R4, trancada por fora com humor pendente (outra aba apagou, restaurou ou trocou o PIN; ou o cofre mudou ao tocar "Guardar") (⚠, recado `trancada-outra-aba`):** "Por segurança, a terapia foi trancada porque foi mudada em outra aba. O humor que você marcou não foi guardado. Entre de novo com o PIN (se você trocou o PIN lá, use o PIN novo) e marque de novo." Nada foi gravado no cofre novo. Nunca diz "foi guardado" nem "a terapia continua aberta".
- **Botão "Trancar agora" com gravação falhando:** a terapia continua aberta e aparece a TerapiaGravacaoFalhou já definida, com textos de humor: caixa ⚠ 16px/600 "Não foi possível guardar o humor que você marcou. A terapia continua aberta." e linha "Se trancar agora, o humor marcado não será guardado." Botões "Tentar guardar de novo" (principal) e "Trancar mesmo assim" (neutro; tranca com R3).
- Só o tempo e o esconder não dão chance de perguntar; por isso R1 e R3 existem.

### Conferência do texto provisório de `trancada-outra-aba`
Texto atual (sem humor pendente): "Por segurança, a terapia foi trancada porque foi mudada em outra aba. Entre de novo com o PIN (se você trocou o PIN lá, use o PIN novo)." **Confirmado como está.** Calmo, diz o que aconteceu e o que fazer, sem culpa e sem alarme. Pequeno ajuste só de pontuação, opcional: nada. Com humor pendente vale o R4 acima (acrescenta uma frase no meio e "e marque de novo" no fim). O ajuste do aviso de corrida rara com "trocar o PIN" fica como dívida do `produto`.

### Acessibilidade e toques
- **Grupo de rádio:** o bloco das carinhas é `role="radiogroup"`, nome pelo título "Como você se sentiu hoje?" e descrição pela data (`aria-describedby`). Cada carinha é `role="radio"` com `aria-checked`, nome "1, Muito mal", "2, Mal", "3, Mais ou menos", "4, Bem", "5, Muito bem"; o desenho é `aria-hidden`. Teclado: Tab entra no grupo (na carinha marcada, ou na 1ª se nenhuma), setas movem e marcam, Espaço marca; Tab sai para "Guardar". Marcar não grava.
- Estados falados por `role="status"` (polite, nunca assertive): "Marcado: 4, Bem. Ainda não guardado." / "Humor de hoje guardado: 4, Bem. Guardado só neste aparelho." / mensagens de falha, conflito e tirar.
- Cor nunca é a única informação: marcada = tracejado + peso da palavra + linha de texto; guardada = borda contínua + ✓ + texto; falha e conflito = ⚠ ou ícone + palavras.
- Alvos: carinhas ≥ 52 x 96 px; botões 48px+, largura total, empilhados com 12px; texto mínimo 16px (palavra da carinha 14px/600 no celular, com número e desenho); sem rolagem lateral em 320; no celular os botões do cartão ficam no fim dele, nunca fixos sobre o conteúdo. Sem animação, som ou vibração.
- Toques: registrar = carinha (1) + "Guardar" (2); trocar = carinha (1) + "Guardar a troca" (2); desistir da troca = 1; apagar = "Tirar o humor de hoje" (1) + confirmar (2). Ver o humor de hoje: 0 (na terapia aberta; entrar = aba Terapia + PIN, como hoje).
- Foco: carinha tocada mantém o foco; depois de guardar, tirar ou falhar, vai à linha de estado ou à caixa; ao fechar a folha, volta ao link "Tirar o humor de hoje" (ou à linha de estado se ele sumiu).
- Noite virando dia: o cartão continua no dia escrito nele; ao reabrir, mostra o dia novo vazio (sem aviso na tela, só registrado pelo `produto`).

### O que NÃO mostrar
Humor em texto aberto, na tela do PIN, em título da aba, URL ou console; cores de "bom/ruim" (verde/vermelho); carinha sem palavra; número de dias seguidos, média, gráfico, "você ainda não registrou hoje", lembrete; lista de dias anteriores (E2-F4-H4); campo de frase (decidido: só a nota); botão "Guardar" depois de guardar; frase que prometa mais do que o app faz ("guardado na nuvem", "seguro 100%"). A linha "Guardado só neste aparelho" convive com o aviso do navegador logo abaixo.

### E-ink futuro
Preto e branco, texto de 20px ou mais, sem animação. Carinhas só em linhas pretas, no mínimo 56 px, em coluna única de 5 linhas (desenho + número + palavra) se a tela for estreita. Marcada = borda preta de 4px + palavra "Marcado" ao lado (pendente: borda tracejada; guardada: borda contínua + "✓ Guardado"). Avisos com a palavra "Aviso" antes do texto; sem tracejado como única pista.

### Quadros para o artefato
1 **TerapiaDestrancada atualizada** (cartão do humor no topo, "Você entrou." no lugar da frase antiga; celular 360 px e notebook 720 px); 2 **HumorVazio** (celular 360 e 320, "Guardar" desligado); 3 **HumorPendente** (4 marcada, "Ainda não guardado."); 4 **HumorGuardando** ("Guardando..."); 5 **HumorGuardado** (cartão #F1F4F0, "Humor de hoje: 4 (Bem)", data por extenso, "Guardado só neste aparelho", link "Tirar o humor de hoje"; celular e notebook); 6 **HumorTrocando** ("Guardar a troca" e "Deixar como estava"); 7 **HumorTirarConfirmar** (folha, "Manter o humor" e "⚠ Tirar o humor de hoje") e **HumorTirarFalha**; 8 **HumorFalhaGuardar** ("Tentar de novo", nota continua marcada); 9 **HumorOutraAba** (aviso de conflito no mesmo dia); 10 **TerapiaGravacaoFalhou com humor** (terapia aberta, "Tentar guardar de novo" e "Trancar mesmo assim"); 11 **Recados na tela do PIN** (R1 e R2 com ✓, R3 e R4 com ⚠, lado a lado, só pontos no PIN); 12 **Carinhas** (detalhe: 5 estados de borda: nada, pendente tracejada, guardada com ✓, foco, desligada; os 5 desenhos 1 a 5 em linhas pretas; versão e-ink). Pode-se juntar 3, 4 e 6 em um quadro só com três variações.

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
| Proteger a terapia (criar PIN e anotar o código) | 7 toques de botão (Proteger, Continuar, Continuar, Continuar, Anotei, Confirmar), mais digitar o PIN 2 vezes e o código |

## Versão e-ink (futura)

Preto e branco, texto de 20px ou mais, sem animação. A área se distingue por etiqueta, ícone e padrão da barra (contínua ou pontilhada), nunca por cor.
