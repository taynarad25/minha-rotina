# Testes automatizados

## O que são

Testes são pequenos programas que usam o código do app e conferem se o resultado é o esperado. Se alguém mudar algo e quebrar uma coisa que já funcionava, o teste avisa na hora, sem precisar abrir o app e conferir tudo à mão.

Eles rodam só no seu computador, sem internet, sem dados reais e sem tocar no app publicado. A pasta `testes/` não vai para o ar (o site publicado é só a pasta `app/`).

## Como rodar

Precisa só do Node (versão 22 ou mais nova). Não precisa instalar nada.

```
npm test
```

ou, sem o npm:

```
node --test "testes/**/*.test.js"
```

Tudo verde ("pass") e nenhuma linha "fail" significa que está tudo certo.

Se algo falhar, procure a linha `fail`: ela mostra o nome do teste e o que era esperado contra o que o app devolveu.

## Quando rodar

- Antes de abrir ou atualizar um PR.
- Depois de qualquer mudança em `app/js/` (datas, dados, cópia).
- Antes de mexer em algo que já funcionava (por exemplo, as rotinas vão mexer na cópia dos dados).

## O que tem aqui

- `auxiliar.js`: um "localStorage falso" (memória do navegador de mentira) para testar o código que guarda dados.
- `auxiliar-dom.js`: um DOM de mentira pequeno, para testar telas sem navegador (usado em `humor-voltar-tirando.test.js`).
- `datas.test.js`: datas por extenso, datas impossíveis (31/02), limites de 2020 até 10 anos à frente e `feitaEm`.
- `copia.test.js`: conferência da cópia dos dados (válida, quebrada, hostil, versão nova, vazia) e a ida e volta exportar, conferir e restaurar.
- `cartao-data.test.js`: cartão sem data em Hoje e Amanhã e com data nos demais lugares (usa um DOM de mentira mínimo).
- `mensagem-hoje-vazio.test.js`: mensagem do bloco Hoje sem pendentes ("Tudo feito por hoje." ou "Nada para hoje.").
- `armazenamento.test.js`: dados que permanecem ao reler, "tudo ou nada" quando a gravação falha, tarefas antigas sem `feitaEm`, e terapia e backup intocados.
- `areas.test.js`: áreas (D41 e D24): nomes (vazio, 60 e 61 letras, repetido com acento, caixa e espaços, "Sem área" reservado), cor e ícone hostis (`__proto__` etc.), visual das áreas antigas, primeira cor livre, contar uso, remover (manter ou apagar, tudo ou nada com falha simulada), exportar e restaurar, e o visual mostrado na tela.
- `cofre.test.js`: cofre da terapia (E2-F1-H1): vetores, ida e volta, IV novo a cada gravação, PIN errado, trocar PIN e código sem perder dados, envelope adulterado ou com iterações fora da faixa, gravação atômica, varredura do armazenamento sem PIN, código nem texto da terapia, e nenhuma saída de console.
- `recuperacao.test.js`: gerador do código de recuperação (tamanho, alfabeto de 32 letras, sem viés, normalização).
- `pin-regras.test.js`: recusa de PIN óbvio, tamanho e texto que não é número (E2-F2-H1).
- `fluxo-criar.test.js` e `fluxo-criar-borda.test.js`: passos de "Criar o PIN" sem tela: cofre só criado depois do código certo, cancelar nos 5 passos, falha com mensagem fixa, cofre já existente, toque duplo, cancelar durante a criação, nada em console nem storage.
- `fluxo-entrar.test.js`: entrar com o PIN (E2-F2-H2, parte 1): PIN certo e errado com cofre de verdade, mensagem fixa, erro inesperado e `TypeError` sem vazar, clique duplo, salvar antes de trancar, falha ao gravar, esconder o app, cofre já existente, e nada de PIN nem texto em storage ou console.
- `guarda-voltar.test.js`: Voltar do Android nos passos do código, com histórico de mentira.
- `tela-terapia-varredura.test.js`: a tela da Terapia não usa console, storage, URL, title, estilo inline nem copiar/compartilhar; atributos dos campos; descarte ao esconder o app.
- `varredura-html.test.js`: falha se aparecer `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval` ou `new Function` no app (só os ícones fixos estão liberados, em lista).
- `esqueci-fluxo.test.js`: "Esqueci o PIN" (E2-F2-H3) com o cofre de verdade: código certo, PIN novo, freio compartilhado com o PIN, código inválido que não conta, outros erros do cofre, falha no meio, esconder o app, nada em storage e `localStorage` que lança erro.
- `trocar-pin-fluxo.test.js`: "Trocar o PIN" (E2-F2-H4) com o cofre de verdade: sucesso, PIN atual errado e freio, espera, falha sem perder nada, clique duplo, cofre trancado no meio, aba defasada, escondeu o app, tipo da fechadura e cópia antiga.
- `trocar-pin-telas.test.js`: as telas da troca do PIN lidas no código: textos exatos, ordem dos botões, guarda do Voltar única, Esc, esconder o app e a função única `ehSegredoErrado`.
- `erro-cofre.test.js`: `ehSegredoErrado` e o freio contando só `segredo-errado` na entrada e no "esqueci o PIN".
- `esqueci-varredura.test.js`: as telas do "Esqueci o PIN": atributos do campo do código, ordem da tela, Voltar/Esc, esconder o app e nada de console, storage ou innerHTML.
- `humor-virada-qa.test.js`: humor na virada de mês, de ano e em 29/02, e trancar depois da meia-noite com a carinha marcada.
- Os demais casos de teste são escritos pelo `qa` (D37). Cada arquivo novo termina em `.test.js`.
