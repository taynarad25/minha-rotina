# Solução técnica: E2-F4-H1 "Registrar o humor do dia" (D80, D81)

Resumo para a usuária: o humor fica dentro do cofre cifrado, um registro por dia, e duas abas abertas não se atropelam. Se a terapia trancar antes de guardar, a tela diz com sinceridade se guardou ou não.

## 1. Formato dos dados (difícil de desfazer)

```
{ versao: 1, dias: { "2026-12-26": { humor: 4 } } }
```

- Cofre novo tem `{}`: significa "sem registros". Nada de migração agora.
- Dia é objeto (e não um número solto) para a H2 e a H3 somarem campos no mesmo dia sem mudar a forma. Chave do dia: `AAAA-MM-DD` do relógio do aparelho (`hoje()`, `app/js/dados/datas.js:31`).
- Escrever sempre preservando o que não conhecemos: `{ ...dados, versao: 1, dias: { ...dias, [dia]: { ...diaAntigo, humor } } }`. Assim a H2/H3 e uma versão futura não perdem campos.
- Alternativa descartada: lista de `{dia, humor}`. Achar o dia exige varrer tudo e permite dia repetido.
- Para mudar depois: a leitura recusa `versao` desconhecida; a migração para a E3-F4-H1 (um registro cifrado por dia) é uma função em `humor.js` que converte `versao: 1` em `versao: 2`.
- Só a data e a nota existem; nenhum texto livre nesta história.

## 2. Arquivos novos e mudados

Novos:
- `app/js/terapia/humor.js`: funções puras, sem tela e sem cofre. Escala (`NOTAS`: 1 a 5 com palavra), `notaValida`, `classificar(dados)`, `humorDoDia(dados, dia)`, `comHumor(dados, dia, nota)`, `semHumor(dados, dia)`. Devolve objeto novo, nunca muda o que recebeu.
- `app/js/terapia/fluxo-humor.js`: `criarFluxoHumor({ cofre, hoje, aoCofreMudou })`. Guarda em memória `{ diaDaTela, guardado, pendente }`. Métodos: `abrir()`, `escolher(nota)`, `guardar()`, `tirar()`, `obterPendente()` (síncrono), `gravarPendente()`, `descartar()`. Devolve resultados com motivos fixos, nunca o erro original.
- `app/js/telas/terapia-humor.js`: o cartão (DOM). Só desenha e chama o fluxo.

Mudados:
- `app/js/dados/datas.js`: receber `diaValido` (hoje privada em `app/js/terapia/copia.js:59`); `copia.js` passa a importar de lá. Evita copiar a regra.
- `app/js/terapia/fluxo-entrar.js` (ver seção 4).
- `app/js/telas/terapia.js:67` (ligar o fluxo ao `criarEntrada`) e `:596` (já tranca por fora).
- `app/js/telas/terapia-entrar.js:223` (trocar o texto provisório "Registrar o dia chega nas próximas etapas"), `:286` (colocar o cartão logo depois do aviso do navegador e antes de `baixar.faixa`), `:43-65` (recados novos).

Não mudam: `cofre.js` (usa `lerDados` `:495` e `gravarDados` `:521` como estão), `copia.js` `VERSAO_COPIA` `:15`.

## 3. Ler e gravar (o cartão e o cofre)

Tela sempre desenha a partir do estado do fluxo, nunca do que está no campo; refazer a tela não perde a escolha.

`abrir()` (ao desenhar o cartão): `await cofre.lerDados()`, `classificar`, guarda só o número do dia da tela (`guardado`). Enquanto carrega, os botões ficam desligados. O cartão se atualiza sozinho (`atualizar()`); não chama o `redesenhar` geral (que fecharia a pergunta de apagar, `terapia.js:443`).

`guardar()` e `tirar()` fazem a mesma sequência, uma de cada vez (fila de promessas no fluxo; o `gravando` do cofre `cofre.js:532` daria `conflito-gravacao` se duas gravações se cruzassem):
1. `dados = await cofre.lerDados()` (já atualiza o texto conhecido quando outra aba só gravou dados, `cofre.js:515`).
2. `classificar(dados)`: só `vazio` ou `ok` seguem. `versao-nova` e `ilegivel` não gravam nada (motivo `ilegivel`; o cartão fica desligado com texto do `design`; nada é apagado).
3. Se o humor que está no disco para o dia é diferente do que a tela sabia (`guardado`) e diferente da nota escolhida, anota o aviso "outro-humor" com a nota que estava lá.
4. `await cofre.gravarDados(comHumor(...))`.
5. Se der `conflito-gravacao` (`cofre.js:528` ou `:361`): repete os passos 1 a 4 UMA vez. Se falhar de novo: `nao-guardou`, a escolha continua na tela, nada se perde.
6. Sucesso: zera o pendente, atualiza `guardado`, devolve `{ ok: true, aviso }`.

Tradução dos erros (todos viram motivo fixo; nada de `console`, nada do erro original):
- `cofre-mudou` ou `cofre-trancado`: motivo `trancou`. O fluxo chama `aoCofreMudou`, que na tela é `entrada.trancarPorFora()` + `desenhar` (como `terapia.js:596-599`). A terapia tranca, a escolha pendente é descartada e a tela do PIN mostra "O humor que você marcou não foi guardado".
- `falha-gravar`, `dados-grandes`, `cofre-quebrado`, erro desconhecido: motivo `nao-guardou`; a terapia continua aberta, a escolha continua marcada.

`tirar()`: abre a pergunta com `criarFolha` (já usada em `terapia.js:354`): "Tirar o humor de hoje?" com "Tirar o humor" e "Manter". Sem PIN. Ao confirmar, usa a sequência acima com `semHumor` (se o dia ficar sem campo nenhum, a chave do dia some; se sobrar campo da H2/H3, só sai `humor`). Também descarta o pendente desse dia. O botão só aparece quando existe humor guardado no dia da tela. A pergunta fica dentro do cartão e é fechada quando a tela esvazia (esconder o app, trancar), pelo `limpar()` do cartão.

## 4. Pendente síncrono e trancar (`fluxo-entrar.js`)

Hoje: `criarEntrada({ cofre, obterPendente, ... })` em `:71`, `gravarAntesDeTrancar` em `:93-97` passa o pendente direto para `cofre.gravarDados`. O pendente do humor é `{ dia, nota }`, e para gravar precisa ler, juntar e gravar. Mudanças pequenas:

1. `criarEntrada` ganha dois parâmetros opcionais: `gravarPendente = (p) => cofre.gravarDados(p)` (o padrão mantém os testes atuais) e `aoDescartar = () => {}`. A tela passa `obterPendente: humor.obterPendente`, `gravarPendente: humor.gravarPendente`, `aoDescartar: humor.descartar`. `obterPendente` lê uma variável do fluxo, sem `await` (a tela é esvaziada logo depois do `afastar()`, `terapia.js:545`).
2. `gravarAntesDeTrancar` (`:93`) devolve `true` se gravou e `false` se não havia nada; continua lançando se falhar.
3. `trancarDeVez(recado, { gravou })` (`:100`) passa a mexer num segundo aviso, `avisoHumor`: `'guardado'` se gravou; `'nao-guardado'` se havia pendente e não gravou; `null` sem pendente. Lê o pendente ANTES de descartar, depois chama `aoDescartar()`. É separado do `recado` principal para não apagar avisos como "PIN trocado" (`pin-trocado-trancou`). `limparRecado()` também limpa. Exportar `obterAvisoHumor()`.
4. Os quatro caminhos que gravam e trancam passam `gravou`: `trancarPorTempo` (`:117-130`), `trancarAgora` (`:186-203`), `aoEsconder` (`:214-230`), `afastar` (`:236-258`). Em `afastar`, se o tempo ainda não venceu a chave fica e o pendente fica gravado; o aviso só aparece quando tranca de vez.
5. `trancarPorFora` (`:292`), `avisarJaExiste` (`:299`), `aposApagar` (`:308`), `trancarJa` (`:278`), `aposTrocarPin` quando tranca (`:361`) e os outros que trancam: sempre passam por `trancarDeVez` ou chamam `aoDescartar()`, para o pendente nunca sobreviver a uma chave descartada.
6. **Bug existente a consertar junto:** em `trancarAgora` (`:189-197`), se a gravação falhar com `cofre-mudou`, o cofre já se trancou sozinho, mas o estado vira `falha-gravacao` e a tela diz "A terapia continua aberta" (mentira). No `catch`, se `!cofre.estaAberto()`, trancar de vez com o aviso de não guardado, em vez de ir para `falha-gravacao`. Com teste.
7. Quando a gravação falha e o cofre continua aberto (`falha-gravar`), vale o fluxo atual (`falha-gravacao`, "Tentar salvar de novo" / "Trancar mesmo assim"). O texto `gravacao-falhou` (`:48`) é genérico; o `design` ajusta para falar do humor.

O pendente nunca vai para `localStorage`, `sessionStorage`, URL ou `history.state`: só memória. Recarregar ou fechar descarta.

Corrida: se a gravação do `guardar()` ainda está rodando e a tela esconde, `gravarPendente()` entra na mesma fila e espera. O fluxo tem um contador de "geração" que sobe em `descartar()`; operação que termina depois de descartada não mexe em estado nem em tela.

## 5. Relógio e meia-noite

`diaDaTela` é fixado quando o cartão é desenhado sem pendente (`hoje()` injetado, para teste). O pendente carrega o próprio `dia`: guardar usa `pendente.dia`, nunca `hoje()` na hora de gravar. Tela aberta atravessando a meia-noite grava no dia que está escrito na tela. Ao voltar a desenhar sem pendente (voltar ao app, trocar de aba), o dia é atualizado para o novo. Relógio errado, dia errado: risco aceito, sem aviso. `pendente.dia` é conferido com `diaValido` antes de gravar.

## 6. Tamanho

O limite é o do envelope: 2 MB (`cofre.js:54`, conferido em `:357`), uns 1,5 MB de texto aberto. Um dia de humor tem cerca de 26 bytes, então cabem mais de 50 mil dias (mais de 100 anos). Nesta história o limite não é alcançável. Se `dados-grandes` ou `falha-gravar` ocorrer mesmo assim (por exemplo, falta de espaço do navegador), vira `nao-guardou`, sem apagar nada. O aviso de 1,4 MB é da H2/H3. Tirar o humor sempre diminui o tamanho, então funciona perto do limite. A cópia (`LIMITE_BYTES_COPIA`, `copia.js:17`) é igual ao limite do cofre, portanto o que cabe no cofre cabe na cópia.

## 7. Ler dado estranho sem quebrar

`classificar(dados)` devolve:
- `vazio`: objeto sem chaves.
- `ok`: `versao === 1` e `dias` objeto simples.
- `versao-nova`: `versao` inteira maior que 1.
- `ilegivel`: qualquer outra coisa (não é objeto, lista, `dias` errado, chaves desconhecidas sem `versao`).

Por dia: chave fora de `AAAA-MM-DD` válida ou `humor` que não é inteiro de 1 a 5 vira "sem humor" ao mostrar; a entrada continua intacta no disco, e só o dia que ela está salvando é trocado. Usa `Object.hasOwn` e chaves validadas por regex (nada de `__proto__`). `ilegivel` e `versao-nova` nunca gravam. Isso protege contra apagar dado que a gente não entende.

## 8. Cópia e restaurar

`montarCopiaDaTerapia` (`copia.js:29-39`) já leva `env.dados` inteiro. `VERSAO_COPIA` NÃO sobe (D62: o formato do arquivo não mudou). Cópia antiga (`{}`) restaura e vira "sem registros". Atenção para o `design`: o humor só vai para a cópia depois de guardado; escolha ainda pendente não vai. O cartão deve mostrar "Ainda não guardado" enquanto houver pendente.

## 9. Conferir `estaAberto()` depois de trocar PIN

Já está em `aposTrocarPin` (`fluxo-entrar.js:361`): `!cofre.estaAberto()` tranca. Não há tela de `trocarCodigo` (só a função); a condição vale quando essa tela existir. Falta apenas o teste desta história para PIN trocado em outra aba com pendente.

## 10. Onde fica o botão "Tirar o humor de hoje"

Dentro do cartão, embaixo do humor guardado, botão secundário (nunca azul, que é o "Guardar"). Pergunta em folha, igual às outras. Sem tela nova de PIN: a terapia só está aberta se ela já digitou o PIN, e a regra de tempo (D43) continua valendo.

## 11. E-ink

O humor não aparece na tela do Dia nem na versão leve, só de leitura (D44): essa versão é aberta, sem cofre. Nada nesta história pede mudança nela.

## 12. O que o `frontend`/`dev` constroem, em commits pequenos

1. `dev`: `diaValido` para `datas.js` e `copia.js` importando de lá (sem mudar comportamento). Testes atuais passam.
2. `dev`: `humor.js` (puro) e teste: validar, ler o dia, definir, tirar, classificar (vazio, ok, versão nova, ilegível), dia inválido, preservar campos desconhecidos, não mudar o objeto recebido.
3. `dev`: `fluxo-entrar.js` (seção 4: `gravarPendente`, `aoDescartar`, `avisoHumor`, `gravou`, conserto do `trancarAgora`) e testes com pendente de verdade: esconder, trancar por tempo, botão, falha na gravação, `cofre-mudou` no meio, trancado por fora.
4. `dev`: `fluxo-humor.js` e testes (cofre de verdade, 2 dias, fusão com duas abas, mesmo dia com aviso, falha na 2ª tentativa, `cofre-mudou`, dado ilegível, meia-noite, tirar, nada em texto aberto no `localStorage`).
5. `frontend`: `terapia-humor.js` (cartão com as cinco carinhas e palavras, "Guardar", humor guardado, "Guardado só neste aparelho", "Ainda não guardado", "Tirar o humor de hoje" e a pergunta). Ligar em `terapia-entrar.js` e `terapia.js`. Seguir o artefato Design (D23).
6. `frontend`: recados novos na tela do PIN (texto do `design`): `avisoHumor` guardado e não guardado.
7. `dev`: teste do ciclo da cópia (guardar, copiar, apagar, restaurar, ler; cópia antiga sem humor restaura). Roteiro no celular dela (D61).

## 13. Riscos

- **Fechar ou recarregar com escolha pendente** (`pagehide`): a gravação passa por `await` (WebCrypto) e o navegador pode matar a página antes de terminar. Não há como garantir. O texto "Ainda não guardado" e o botão "Guardar" bem à vista reduzem o risco; ao reabrir não há aviso (a memória sumiu). Se ela achar ruim, a saída é guardar com 1 toque (sem pendente), que o `design` pode propor; troca o risco por toque acidental.
- **Pendente + cópia baixada**: a cópia não leva a escolha ainda não guardada (mitigado pelo texto acima).
- **Outra aba grava ao mesmo tempo**: a fusão cobre dois dias diferentes e o mesmo dia (aviso). Não cobre uma terceira gravação no meio da segunda tentativa: nesse caso o resultado é "não foi guardado, tente de novo".
- **Pergunta de "Tirar" aberta quando a terapia tranca**: precisa ser fechada pelo `limpar()` do cartão; testar.
- **Regressão em `fluxo-entrar.js`**: arquivo central com muitos caminhos de trancar; por isso o commit 3 é separado e `qa` roda toda a suíte (D37).
- **Texto de tela**: `trancada-outra-aba` e `gravacao-falhou` continuam provisórios; o `design` revisa junto.
