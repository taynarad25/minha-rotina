# Portão E2-F0-H1: proposta do arquiteto (terapia no aparelho)

Status: PROPOSTA, para validação do `seguranca` e depois da usuária (PO). Sem código. Nada aqui vale como decisão até o `seguranca` validar; depois vira entradas D43 em diante em `docs/decisoes.md`.

## Em linguagem simples

- A terapia fica num "cofre" separado dos dados de rotina, dentro do próprio celular. O que está no cofre é embaralhado (criptografado) antes de ser guardado; sem o PIN, o que existe no aparelho é só texto sem sentido.
- O PIN tem 6 números. Ele abre o cofre. Um PIN de 6 números protege bem contra quem pega o celular e fuça o app; não protege contra alguém muito determinado que copie os arquivos do navegador (veja "Limites").
- Ao criar o PIN, o app mostra um **código de recuperação** (24 letras e números) que ela anota no papel. Esse código abre o cofre se ela esquecer o PIN. Sem PIN e sem código, ninguém recupera nada (nem nós).
- Cópia da terapia: um arquivo separado, também embaralhado. Ele só abre com o **código de recuperação** (não com o PIN). A nuvem (E3) seguirá a mesma regra: só guarda texto embaralhado que só abre com o código.
- Se ela limpar o navegador ou perder o celular sem cópia, a terapia some. O app avisa e lembra de fazer cópia.
- O app não promete proteção contra celular roubado já desbloqueado, vírus ou extensões do navegador.

## 1. Onde ficam os dados e a cópia

**Decisão: `localStorage`, chave própria `minhaRotina:terapia`, um único envelope JSON já cifrado.** Nunca em `minhaRotina:dados`.
- Por quê: volume pequeno (texto de alguns dias por semana, centenas de KB em anos); mesmo mecanismo que ela já entende (D10); a regra de ouro (só módulo próprio mexe na chave) continua.
- Descartado: IndexedDB (mais código e API assíncrona de baixo nível, sem ganho para esse volume). Revisar se passar de ~2 MB (limite de proteção no código: recusar gravar acima disso e avisar).
- Descartado: misturar na chave de dados (a cópia D33 e o backup de dados corrompidos, que é texto aberto, pegariam terapia; D33, D34 e o comentário em `armazenamento-local.js` já proíbem).
- Nada de terapia em texto aberto em lugar nenhum: nem backup de "dados corrompidos", nem cache do service worker, nem `console.log`, nem título de aba. Fora do cofre só existe: tamanho do envelope, parâmetros da chave (sal, iterações) e o contador de tentativas.

**Cópia de segurança.** D33/D34 ficam como estão (sem terapia). Nova história própria (E2-F5): "Exportar/restaurar cópia da terapia", botão separado, arquivo `minha-terapia-AAAA-MM-DD.json`.
- O arquivo é o envelope **sem a fechadura do PIN**: leva só os dados cifrados e a fechadura do código de recuperação. Restaurar = escolher o arquivo, digitar o código, criar um PIN novo; SUBSTITUI a terapia atual do aparelho (com resumo e confirmação, como D34). Validação estrita do arquivo antes de gravar (tamanhos, base64, campos conhecidos), como D34.
- Por quê sem a fechadura do PIN: o código tem ~120 bits de sorte e não pode ser adivinhado; um PIN de 6 números pode ser testado até o fim por quem tiver o arquivo (1 milhão de combinações). O arquivo fica em Downloads, e a nuvem é de terceiros: só vale entregar a eles algo protegido pelo código.
- Custo para ela: trocar de aparelho (D3) e recuperar de cópia exigem o código de recuperação. Por isso, ao criar o PIN, o app obriga a "provar" que anotou (digitar o código de volta).

## 2. Criptografia no aparelho

Só **WebCrypto** do navegador (nenhuma biblioteca, nenhuma criptografia "feita à mão"). Funciona offline, é gratuito, e os testes do `qa` rodam no Node (que tem o mesmo `crypto.subtle`).

**Duas chaves em camadas (ideia central):**
- **Chave dos dados (CD):** 256 bits aleatórios, criada uma vez (`generateKey`, AES-GCM). Ela cifra a terapia. Nunca é guardada solta.
- **Fechadura do PIN:** do PIN sai uma chave (CP) que cifra (embrulha) a CD.
- **Fechadura do código de recuperação:** do código sai outra chave (CR) que também embrulha a mesma CD.
- Trocar o PIN = embrulhar a CD de novo com o PIN novo; não recifra a terapia (rápido e sem risco de perder dado). Recuperar = abrir a CD pela fechadura do código e criar nova fechadura de PIN.

**Derivação do PIN:** PBKDF2-SHA-256, **600.000 iterações** (mínimo de referência da OWASP para SHA-256), sal aleatório de 16 bytes por fechadura. O número de iterações é gravado no envelope; o `dev` mede no celular da PO e, se passar de ~1 s, pode baixar até 300.000 com aval do `seguranca`; nunca abaixo disso. Descartado: Argon2 e scrypt (melhores, mas não existem no WebCrypto; exigiriam biblioteca WASM + afrouxar a CSP com `wasm-unsafe-eval`, e dependência para uma iniciante manter). O código de recuperação usa a mesma função (um só caminho de código), embora tenha entropia de sobra.

**Cifra dos dados:** AES-256-GCM, IV de 12 bytes **novo e aleatório a cada gravação** (nunca reaproveitar IV com a mesma chave), etiqueta de 128 bits. Dado adicional autenticado (AAD) = texto fixo com a versão do formato, para o envelope não ser trocado por outro. A CD embrulhada usa `AES-GCM` também (um modo só).

**O que fica guardado (envelope):**
```
{ versao: 1,
  pin:        { iteracoes, sal, iv, chaveEmbrulhada },   // fechadura do PIN
  recuperacao:{ iteracoes, sal, iv, chaveEmbrulhada },   // fechadura do código
  dados:      { iv, texto }                              // terapia cifrada (JSON dentro)
}   // tudo em base64
```
Nunca guardados: PIN, código de recuperação, CD solta, chave derivada.

**Validar o PIN sem guardar o PIN:** não existe "hash do PIN". Tenta-se abrir a CD com a chave derivada; o GCM tem etiqueta de autenticação, então PIN errado falha na hora ("não abriu"), PIN certo abre. Isso também evita um segundo alvo de ataque (um hash guardado).

**Em memória:** ao desbloquear, a CD é importada como `CryptoKey` **não extraível** e fica só numa variável do módulo do cofre. Bloquear = jogar fora a referência, apagar a tela da terapia. (JavaScript não garante apagar o texto da memória; veja "Limites".)

**Estrutura de código sugerida (sem escrever):** `app/js/terapia/cripto.js` (só funções de WebCrypto, sem tela), `cofre.js` (envelope, estado bloqueado/aberto, tempo de bloqueio, tentativas), `recuperacao.js` (gerar e conferir o código), `copia-terapia.js` (exportar/restaurar) e a tela em `telas/terapia.js`. As telas só falam com `cofre.js`, como falam com `repositorio.js` (mesmo espírito da regra de ouro). Dentro do texto cifrado, cada registro (dia, item de pauta) já leva `id` e `atualizadaEm`, para a E3 poder sincronizar sem migração difícil.

## 3. PIN

- **Tamanho: 6 números.** 4 números (10 mil combinações) cai em segundos. 6 é um equilíbrio com digitar no celular. Aceitar só dígitos; recusar sequências óbvias (123456, 000000, 111111 etc.) e datas simples não dá para detectar, então só as óbvias. Opção "senha mais longa" fica para depois (Talvez), se ela quiser mais proteção.
- **Erros e espera:** a cada 5 erros seguidos, espera crescente (30 s, 1 min, 5 min, 15 min, teto 15 min), com contagem regressiva visível; o contador fica gravado no aparelho para não zerar ao recarregar. Honestidade: isso é um freio para quem usa o app na tela. Quem copiar os arquivos do navegador ignora o freio; a barreira real é o custo do PBKDF2 (0,3 a 1 s por tentativa) mais o tamanho do PIN. Descartado: apagar a terapia após N erros (uma criança, um gato ou um erro de digitação destruiria o que ela escreveu).
- **Bloqueio automático** (valores padrão; a PO decide a regra geral, veja pergunta 1):
  - ao esconder a aba ou o app (trocar de app, apagar a tela): o conteúdo some imediatamente da tela (a miniatura do "recentes" não mostra a terapia); a chave é descartada depois de 1 minuto fora;
  - parada: 5 minutos sem toque ou tecla com a aba aberta;
  - ao trocar para outra aba do app (Dia, Áreas...): conteúdo some na hora; chave descartada junto com a regra acima.
  - Limite: o app Android pode ser congelado pelo sistema, o que atrasa o relógio; por isso, ao voltar, o cofre confere a hora (`Date.now()` comparado ao último uso) e bloqueia se passou do limite.
- **Tela bloqueada:** só o cadeado, "Terapia bloqueada", campo do PIN e o link "Esqueci o PIN". Sem humor, sem datas, sem contagem de registros, sem frase de "último registro". Nada da terapia nas outras abas enquanto bloqueada (veja pergunta 3 sobre a tela do dia).
- **Quando pedir o PIN:** é decisão de negócio (pergunta 1).
- **PIN na digitação:** campo `type="password"` com `inputmode="numeric"`, `autocomplete="off"` (para o navegador não oferecer salvar). Teclado aberto mostra os pontinhos.

## 4. Código de recuperação (D16)

- **Gerado** na hora de criar o PIN, com `crypto.getRandomValues`: 24 caracteres de um alfabeto sem confusões (sem 0/O/1/I), em grupos de 4 ("K7QM-2XTA-..."), ~120 bits de sorte.
- **Como funciona:** ele é a segunda fechadura da mesma CD (item 2). Não substitui nem enfraquece o PIN: o PIN continua com sua própria fechadura; abrir por um caminho não revela o outro. Esquecer o PIN: digita o código, o app abre a CD, ela cria PIN novo, nova fechadura de PIN. Sem aviso de "seu PIN foi mudado" (não há conta).
- **Como ela anota:** aparece uma vez, em tela cheia, com texto simples: "Anote no papel e guarde como guarda um documento. Quem tiver este código abre sua terapia sem o PIN. Não tire print nem salve neste celular." Sem botão "copiar" nem "baixar" (a área de transferência e a galeria são lugares fáceis de vazar). Para continuar ela precisa **digitar o código de volta** (confirma que anotou certo). Pode pedir para ver de novo? **Não**: depois de fechado, o app não consegue mostrá-lo (não o guarda). Para trocar de código: desbloquear com o PIN, "Gerar novo código" (nova fechadura, a antiga some).
- **Aviso fixo ao criar o PIN (D16 e requisitos 3.4):** "Se esquecer o PIN e perder o código, ninguém consegue recuperar sua terapia, nem eu."

## 5. Limpar o navegador, trocar de celular e nuvem (E3)

- **Limpar dados do site / desinstalar o app / perder o celular:** a terapia some (como o resto, mas aqui é mais grave). Mitigações baratas: (a) pedir armazenamento "persistente" (`navigator.storage.persist()`), que evita limpeza automática do sistema (não impede a usuária de limpar); (b) aviso permanente (E2-F5-H2), com "última cópia da terapia: ... dias atrás" e lembrete depois de 14 dias sem cópia, só dentro do app (sem notificação).
- **Trocar de celular (D3, E2-F5-H2):** exportar a cópia da terapia no celular antigo, restaurar no novo com o código. Sem cópia e sem nuvem, não há como levar.
- **E3 (nuvem):** a nuvem **nunca recebe texto aberto, PIN, CD solta nem a fechadura do PIN**. Recebe só os dados cifrados e a fechadura do código de recuperação (os mesmos itens do arquivo de cópia). Um aparelho novo entra com Google + código de recuperação, depois cria PIN novo. Isso é por que o código tem 120 bits: um vazamento do Firebase, ou da conta Google, só dá texto que não dá para quebrar na prática. Na E3 é preciso decidir sincronizar por registro (cada dia cifrado separado, melhor para conflito e tamanho) em vez de um envelope único; por isso cada registro já nasce com `id` e `atualizadaEm` dentro do texto cifrado (migração `versao: 2` com função de migração, como D10). Regras do Firebase não conseguem conferir o conteúdo cifrado (só `uid` e tamanho): quem valida o formato é o app e o `seguranca` na E3. Metadados visíveis ao Firebase: tamanho, horário de gravação e quantidade de documentos. Isso precisa de aceite do `seguranca` e da PO na E3.

## 6. O que o app não consegue garantir

- **Celular desbloqueado e aberto no app:** quem estiver com o app desbloqueado vê a terapia. O bloqueio automático reduz a janela, não elimina.
- **Alguém que copie os arquivos do navegador** (celular com acesso de depuração, backup do Android, cópia do perfil no computador): consegue testar PINs offline. 6 números cai de minutos a poucas horas com placa de vídeo, mesmo com 600 mil iterações. O código de recuperação não tem esse problema. Para dados cifrados que saem do aparelho (arquivo e nuvem) usamos só o código, por isso.
- **Extensões do navegador, vírus, teclado malicioso, leitor de tela e captura de tela:** conseguem ler a tela e as teclas digitadas. Fora do nosso controle. Orientação: usar o app só em navegador sem extensões que ela não conhece; em celular dela.
- **CSP (`app/_headers`):** hoje bloqueia scripts de fora (`script-src 'self'`, sem inline) e conexões a terceiros (`connect-src 'self'`), que impede um script injetado de enviar a terapia para fora. A E3 vai abrir Firebase/Google nessas regras; a regra de ouro passa a ser: nenhum script de terceiro na página da terapia além do necessário, sem `innerHTML` com texto digitado (sempre `textContent`), sem bibliotecas novas. O `seguranca` deve rever a CSP no início da E3.
- **Memória:** o texto aberto existe na memória da página enquanto desbloqueado. Sem garantia de apagar. Sem proteção contra quem tem acesso total ao aparelho.
- **Não é auditoria:** usamos peças padrão do navegador, mas o conjunto não foi auditado por terceiros. O app deve dizer "protegida por PIN e criptografia", não "inviolável".
- **Privacidade do PIN no ombro:** campo mascarado; sem mostrar o PIN.

## 7. Riscos e perguntas para a PO

Riscos que persistem: (1) perda do código + PIN = perda definitiva (aceito, é o que ela pediu em D16); (2) PIN de 6 números é fraco contra cópia dos arquivos (mitigado por não sair do aparelho e por o arquivo/nuvem usarem só o código); (3) limpar navegador (aviso e cópia); (4) E3 abre a CSP; (5) terapia só se protege se ela fizer a cópia (hábito).

**Perguntas de negócio (linguagem simples, com recomendação):**

1. **Quando o app pede o PIN da terapia?**
   - A (recomendada): sempre que ela voltar depois de sair do app por mais de 1 minuto, ou ficar 5 minutos parada na terapia. No dia a dia, abre e escreve; se deixar o celular de lado, tranca sozinho.
   - B: toda vez que entrar na aba Terapia, mesmo que acabe de sair dela. Mais seguro, mais chato.
   - C: uma vez, e fica aberta até ela fechar o app. Mais cômodo, mais risco se alguém pegar o celular.
2. **Trocar de celular ou restaurar a cópia da terapia exige o código de recuperação** (não só o PIN), porque assim o arquivo e a nuvem não podem ser quebrados por quem os achar. Ela aceita guardar o código no papel como parte do uso?
   - A (recomendada): sim; o app só deixa continuar depois de ela digitar o código de volta.
   - B: arquivo e nuvem também abrem com o PIN. Mais fácil, mas quem achar o arquivo pode descobrir o PIN em poucas horas de computador.
3. **O que aparece na tela do dia sobre a terapia quando o cofre está trancado** (lembrete "o que levar" no dia da sessão, D3)?
   - A (recomendada): nada; ao abrir a tela do dia só aparece "Terapia" com um cadeado se ela quiser (depois que destrancar na sessão do app, mostra o lembrete). Zero vazamento.
   - B: só "Hoje tem sessão", sem pauta nem humor. Útil, mas a data da sessão fica sem proteção no aparelho (qualquer um que abra o app vê que tem sessão hoje).
4. **PIN de 6 números (recomendada) ou senha mais longa?** 6 números: rápido de digitar, protege de quem fuça o app. Senha longa: bem mais forte, mais chato todo dia. Pode ficar para depois como opção.

Aviso e escopo (sem decisão nova): a cópia da terapia entra como história própria na E2 (decidido acima: separada de D33/D34); "Resumo para a psicóloga" e formato com a terapeuta continuam pendentes e não bloqueiam a base.

## 8. Ordem sugerida da E2 depois do portão e mudanças no backlog

O backlog atual ordena PIN antes de "guardar criptografado" (E2-F5-H1), mas não dá para criar PIN sem a camada de cripto. Mudança proposta (para o `produto` aplicar depois do aceite):

1. **E2-F0-H1** (este portão) vira D43 a D4x em `docs/decisoes.md`, depois da validação do `seguranca` e do aceite da PO nas 4 perguntas.
2. **E2-F5-H1 sobe para primeiro** e vira "Cofre: cripto, envelope e testes" (sem tela de registro): `cripto.js`, `cofre.js`, testes no `qa` (vetores, IV novo a cada gravação, PIN errado falha, trocar PIN não perde dados, envelope adulterado é recusado). Fluxo completo, modelo forte.
3. **E2-F1-H1** Criar PIN (usa o cofre) + **E2-F1-H4** código de recuperação: juntar no mesmo PR ou em PRs seguidos, porque o PIN só pode ser criado junto com o código (a CD só tem sentido com as duas fechaduras). Sugestão: H1 e H4 viram uma história "Criar o PIN e anotar o código".
4. E2-F1-H2 Entrar com PIN (inclui espera por erros, bloqueio automático e tela bloqueada). Adicionar "Esqueci o PIN: usar o código" (hoje falta no backlog; só a H4 gera o código, nenhuma história o usa para entrar).
5. E2-F1-H3 Trocar o PIN.
6. **E2-F5-H2** (aviso sobre limpar navegador) sobe para logo antes do primeiro registro real: ela não deve escrever terapia sem ver o aviso; mais a cópia: **nova história E2-F5-H3 "Exportar e restaurar a cópia da terapia (com o código)"**, também antes de ela usar a terapia de verdade, porque fecha o ciclo (sem ela, dá para escrever mas não para sair do aparelho).
7. Depois: F2 (humor, perguntas, texto, histórico), F3 (pauta, sessão, "o que levar", conforme a pergunta 3), F4 (resumo da semana). F3-H3 depende da resposta da pergunta 3.
8. Nova história pequena: "Gerar novo código de recuperação" (E2-F1-H5), pode ficar para o fim da F1.

Todas continuam fluxo completo (E2). Mantém-se a regra de nenhum registro de terapia ir ao ar sem o cofre, o aviso e a cópia.

## Para o `seguranca` conferir

PBKDF2 600 mil (aceitar 300 mil mínimo?); AAD e IV novos; CD não extraível em memória; PIN de 6 dígitos e o freio só de tela; arquivo/nuvem só com a fechadura do código; ausência de texto aberto (backup de corrompidos, cache, logs); bloqueio ao esconder; CSP na E3; tamanho máximo do envelope e validação do arquivo restaurado (mesma disciplina da D34).

## Revisão do seguranca (portão E2-F0-H1)

**Veredito: APROVADO COM EXIGÊNCIAS.** (Texto registrado pela sessão principal a partir do relatório do `seguranca`, que não tem permissão de escrita. Ele revisou o texto da proposta e uma amostra do código; ainda não existe código de criptografia. Se o app um dia tiver outros usuários, recomenda revisão de um especialista humano em criptografia.)

### Vetos
1. Opção B da pergunta 2 (PIN abrindo arquivo de cópia ou nuvem): offline, 6 dígitos caem em minutos ou poucas horas.
2. Opção C da pergunta 1 (cofre aberto até fechar o app): o PWA fica vivo por dias.
3. Terapia em texto aberto em qualquer lugar (backup de corrompidos, cache, log, título, URL) e botão copiar ou baixar do código.
4. Guardar hash do PIN, PIN ou código no aparelho; iterações abaixo de 300 mil; IV reaproveitado ou por contador; linguagem como "inviolável", "ninguém acessa" ou "criptografia forte".

### Exigências
1. Contradição "chave não extraível" × "trocar o PIN só reembrulha": a chave dos dados nasce extraível só no instante de embrulhar e a referência é descartada; no dia a dia entra por `unwrapKey` com `extractable:false`. Trocar o PIN ou gerar novo código exige o PIN atual, desembrulha uma cópia extraível temporária, reembrulha com sal e IV novos e descarta a cópia, sempre com os parâmetros atuais do app.
2. "Gerar novo código: o antigo some" é falso: cópias e nuvem antigas continuam abrindo com o código velho. Gerar novo código gira a chave dos dados e recifra tudo; se ficar para depois, a tela deve dizer que as cópias antigas continuam abrindo com o código antigo.
3. AAD = versão + papel ("dados", "pin" ou "recuperacao") em todo uso do AES-GCM, inclusive no embrulho. IV de 12 bytes aleatórios, novo a cada gravação e a cada reembrulho.
4. Validar envelope e arquivo restaurado: `iteracoes` só entre 300.000 e 2.000.000; campos conhecidos, base64 válido, tamanhos fixos de sal e IV, limite de 2 MB; tudo ou nada, como a D34.
5. Gravação atômica: confirmar que o envelope novo abre antes de trocar; se a gravação falhar, manter o antigo.
6. Salvar antes de trancar: cifrar e gravar o texto pendente ao esconder a aba, ainda com a chave viva, e só então descartar a chave.
7. Bloqueio ao esconder: tratar `visibilitychange`, `pagehide` e `pageshow` e conferir `Date.now()` ao voltar; limpar DOM, campos e variáveis ao trancar. Retirar a promessa sobre a miniatura dos recentes e qualquer promessa contra captura de tela.
8. Sem vazamento por erro: em `app/js/terapia/` nada de `console.*` com o objeto de erro (só mensagens fixas); sem terapia em URL, hash, title ou localStorage aberto; a chave `dados-corrompidos` nunca recebe terapia; se o envelope quebrar, não apagar: guardar cópia em chave própria da terapia.
9. Campos de entrada: PIN com `inputmode=numeric`, `autocomplete=off`, `autocorrect=off`, `spellcheck=false`, sem form com envio e sem campo de usuário (se o Chrome ainda oferecer salvar senha, usar `type=text` com CSS `-webkit-text-security`). Código de recuperação sem autopreenchimento e com normalização (maiúsculas, sem hífens e espaços). Textos da terapia com `autocomplete=off` e `spellcheck=false`; avisar que o teclado do aparelho pode aprender palavras.
10. Gerador do código: alfabeto de exatamente 32 caracteres (sem 0, O, 1 e I), `getRandomValues` com `byte & 31`, 24 caracteres = 120 bits. Aparece em tela cheia e é removido do DOM ao confirmar; não vai em estado global, log nem storage.
11. XSS: a CSP atual (`script-src 'self'` sem inline, `connect-src 'self'`) serve para a E2, mas não é garantia. Teste do `qa` que falhe se houver `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval` ou `new Function` com texto digitado ou de arquivo, no app inteiro. Na revisão de CSP da E3, avaliar Trusted Types.
12. Testes: vetores conhecidos; IV diferente a cada gravação; PIN errado falha; trocar o PIN não perde dados; envelope adulterado ou com iterações fora da faixa é recusado; varredura de localStorage e sessionStorage sem PIN, código nem texto da terapia; nenhuma saída de console nos fluxos da terapia; a fechadura do PIN tem campo `tipo` (pin6 ou senha), para trocar por senha longa sem recifrar. Linguagem do app: "protegida por PIN e criptografia no aparelho"; dizer que o PIN de 6 dígitos protege contra quem mexe no app, não contra quem copia os arquivos do navegador.

### Aceitável como está
- PBKDF2-SHA-256 com 600 mil iterações (padrão 1.200.000 desde a D79) (cerca de 0,5 a 2 s em celular modesto; mostrar "Abrindo..."); o piso de 300 mil só com aval do `seguranca` depois de medir no celular da PO.
- Código de recuperação usando a mesma função PBKDF2; AES-256-GCM; chave dos dados embrulhada pelas duas fechaduras; sem hash do PIN.
- Freio de tentativas só na tela; não apagar a terapia após N erros. A barreira real contra cópia dos arquivos é só o custo do PBKDF2, que não é forte (minutos de GPU para 10^6 PINs); aceito porque o que sai do aparelho usa só o código.
- Exportação só com a fechadura do código (sugestão, baixa prioridade: nome neutro `minha-rotina-cofre-AAAA-MM-DD.json`).
- `app/sw.js` sem cache hoje; na E5 o offline só guarda arquivos estáticos.
- E3 com nuvem só de dados cifrados e fechadura do código, com nova revisão do `seguranca` no início da E3 (CSP, regras do Firebase, metadados). Quem tomar a conta Google pode apagar ou reverter dados na nuvem: o GCM detecta adulteração, mas não reversão nem exclusão.

### Recomendação para as 4 perguntas de negócio
1. Opção A (1 min fora ou 5 min parada). B é aceitável, só mais chata. C está vetada.
2. Opção A, com a prova de digitar o código de volta. B está vetada.
3. Opção A (nada, só o cadeado). B só valeria com aceite explícito e registrado da PO de que a data da sessão fica fora do cofre; não recomendado.
4. 6 dígitos agora, com a "senha mais longa" garantida pelo desenho (exigência 12). Explicar que o PIN protege contra quem mexe no app, não contra quem copia os arquivos do navegador.

- E2-F2-H6 (D68 a D71): o cofre aberto lembra, só na memória, o texto do envelope e as fechaduras de quando abriu. Gravar, ler, baixar e abrir conferem isso no disco; se o cofre virou outro (outra aba apagou, restaurou ou trocou PIN ou código), a aba tranca sem apagar nada. Restaurar por cima não deixa cópia do envelope antigo no armazenamento. O padrão de voltas do PBKDF2 era 600.000; passou a 1.200.000 na E2-F2-H8 (D79), para cofres novos e fechaduras regravadas.
