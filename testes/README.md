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

## Quando rodar

- Antes de abrir ou atualizar um PR.
- Depois de qualquer mudança em `app/js/` (datas, dados, cópia).
- Antes de mexer em algo que já funcionava (por exemplo, as rotinas vão mexer na cópia dos dados).

## O que tem aqui

- `auxiliar.js`: um "localStorage falso" (memória do navegador de mentira) para testar o código que guarda dados.
- `datas.test.js`: teste de exemplo das datas.
- Os demais casos de teste são escritos pelo `qa` (D37). Cada arquivo novo termina em `.test.js`.
