# Minha Rotina

App pessoal de rotina e tarefas, feito como site instalável (PWA) com HTML, CSS e JavaScript puros. Sem npm e sem build.

## Como rodar no seu computador

Precisa só do Python 3 (ou qualquer servidor de arquivos simples):

```
cd app
python3 -m http.server 8000
```

Abra http://localhost:8000 no navegador. (Não abra o `index.html` com duplo clique: o service worker só funciona via servidor.)

## Estrutura

- `app/`: tudo que vai para o ar (página, estilos, scripts, ícones, manifesto).
- `docs/`: decisões, backlog e guia de estilo.

## Como será publicado

No Cloudflare (plano gratuito, Workers com arquivos estáticos), apontando para o repositório do GitHub; o arquivo `wrangler.jsonc` define a pasta `app/`, sem comando de build. O passo a passo para a usuária está em [docs/publicacao.md](docs/publicacao.md).

## Segredos

Nunca coloque senhas ou chaves no código. O arquivo `.env` fica fora do Git (veja `.gitignore`).
