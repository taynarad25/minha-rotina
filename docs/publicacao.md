# Como publicar o app no Cloudflare Pages

Este guia é para você fazer no navegador, uma vez só. Custa zero (plano gratuito). Depois disso, toda vez que um PR for aceito (merge) na `main`, o site atualiza sozinho em um ou dois minutos.

## Antes de começar

- Você precisa estar com o login do GitHub (conta `taynarad25`) à mão.
- O Cloudflare não pede cartão de crédito no plano gratuito. Se pedir, pare e avise.

## Passo a passo

1. Abra https://dash.cloudflare.com/sign-up e crie uma conta gratuita (e-mail e senha, ou outro login que ele oferecer). Confirme o e-mail.
2. No menu da esquerda, clique em **Workers & Pages**.
3. Clique em **Create** (Criar) e depois na aba **Pages**.
4. Clique em **Connect to Git** (Conectar ao Git) e escolha **GitHub**.
5. O GitHub vai pedir autorização. Escolha **Only select repositories** (só repositórios selecionados) e marque somente `taynarad25/minha-rotina`. Confirme.
6. Selecione o repositório `minha-rotina` e clique em **Begin setup**.
7. Preencha assim (o resto deixe como está):
   - **Project name**: `minha-rotina` (esse nome vira parte do endereço).
   - **Production branch**: `main`.
   - **Framework preset**: `None`.
   - **Build command**: deixe vazio.
   - **Build output directory**: `app`.
   - **Environment variables** (variáveis de ambiente): não coloque nenhuma. Por enquanto o app não precisa de nenhuma.
8. Clique em **Save and Deploy** (Salvar e publicar) e espere terminar (cerca de 1 minuto).

## O que você vai ver

Um endereço parecido com `https://minha-rotina.pages.dev` (pode ter letras extras se o nome já existir). Abra no navegador: é o seu app.

## Como instalar no celular

- **Android (Chrome)**: abra o endereço, toque no menu (três pontinhos) e em **Instalar app** (ou **Adicionar à tela inicial**).
- **iPhone (Safari)**: abra o endereço, toque em **Compartilhar** (quadrado com seta) e em **Adicionar à Tela de Início**.

## Atenção: seus dados ficam só no aparelho

Nesta etapa os dados ficam guardados no navegador de cada aparelho, e cada endereço tem os seus próprios dados:

- O celular e o computador **não** compartilham tarefas.
- Se você abrir o app por **outro endereço** (por exemplo, trocar o nome do projeto no Cloudflare), ele aparece vazio. Trocar o endereço depois "perde" os dados daquele endereço (eles continuam no aparelho, mas só aparecem no endereço antigo).
- Limpar os dados do navegador ou desinstalar o app apaga as tarefas.

Por isso, escolha o nome do projeto com calma: é melhor não mudar depois. A nuvem (para sincronizar aparelhos) vem na etapa 3.

## Como conferir que deu certo

- [ ] O endereço `.pages.dev` abre o app com a tela do Dia.
- [ ] Dá para criar uma tarefa na aba Nova, marcar como feita, editar e apagar.
- [ ] Ao recarregar a página (F5), a tarefa criada continua lá.
- [ ] No celular, aparece a opção de instalar e o ícone aparece na tela inicial.
- [ ] Depois de instalado, o app abre em tela cheia, sem a barra do navegador.

## Como desfazer

- **Voltar a uma versão anterior**: no Cloudflare, abra o projeto, aba **Deployments**, escolha uma publicação antiga e use **Rollback to this deployment** (ou o menu com três pontinhos). O Cloudflare guarda as versões anteriores.
- **Tirar o site do ar**: em **Settings** do projeto, role até o fim e use **Delete project**. O código no GitHub não é afetado.
- **Cortar o acesso ao GitHub**: em https://github.com/settings/installations, ache o Cloudflare Pages e remova.

## O que NUNCA fazer

- Nunca cole senha, token ou chave de nenhum serviço em chat, issue, PR ou arquivo do projeto. Se um passo pedir login, faça você mesma no navegador.
- Nunca coloque segredos em "Environment variables" sem antes falar com o agente de segurança.
- Não compartilhe o endereço do app se não quiser que outras pessoas o abram (hoje não há login; os dados porém ficam só no aparelho de cada pessoa).

## Para quem mantém o projeto

- O arquivo `app/_headers` define os cabeçalhos de segurança (CSP restritiva e outros). A E3 (Firebase/Google) vai precisar liberar os domínios do Firebase em `connect-src` e afins.
- O `sw.js` e o `manifest.webmanifest` usam `no-cache` para as atualizações chegarem logo.
