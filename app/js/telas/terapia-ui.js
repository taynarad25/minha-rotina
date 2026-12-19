// Peças de tela comuns da aba Terapia (E2-F2-H2). Antes ficavam dentro de terapia.js;
// foram para cá porque agora duas telas as usam (criar o PIN e entrar com o PIN).
// Decisão (arquiteto, D-H2): um arquivo comum só da Terapia; nada duplicado.
//
// Regra de segurança: todo texto entra com textContent (innerHTML só em criarIcone, com
// desenhos fixos nossos). O campo de PIN não tem <form>, nome nem usuário: o navegador
// não oferece "salvar senha".
import { MENSAGENS_PIN, TAMANHO_PIN, somenteDigitos } from '../terapia/pin-regras.js';
import { criarIcone } from './icone.js';

// Desenhos fixos (traço simples, como os outros ícones do app).
export const ICONE_AVISO = '<path d="M12 3L2 20h20z"/><path d="M12 10v4.5M12 17v.5"/>';
export const ICONE_VOLTAR = '<path d="M15 6l-6 6 6 6"/>';
export const ICONE_CADEADO = '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>';
// Cadeado aberto: o arco sobe e fica solto do lado direito.
export const ICONE_CADEADO_ABERTO = '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-1.9"/>';
// Relógio (tela de espera): círculo com os ponteiros.
export const ICONE_RELOGIO = '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>';
export const ICONE_CHECK = '<path d="M5 12.5l4.5 4.5L19 7.5"/>';

// Aviso de limpar o navegador (E2-F3-H1). Os textos moram AQUI, uma vez só, e as telas usam
// estas constantes (nada de texto copiado). Com a cópia da terapia pronta (E2-F3-H2, partes 1 e 2),
// o aviso diz o caminho real: baixar na terapia aberta e restaurar com o código. O aviso é sempre fixo.
const FRASE_COPIA_ARQUIVO =
  'Só uma cópia em arquivo ajuda: baixe uma na terapia aberta e, para devolvê-la, use Restaurar uma cópia com o código de recuperação.';
export const TITULO_AVISO_NAVEGADOR = 'Se você limpar o navegador';
// Versão longa: 5º bloco da explicação.
export const TEXTO_AVISO_NAVEGADOR_LONGO =
  'Sua terapia fica só neste aparelho. Se você limpar os dados do navegador, trocar de celular ou desinstalar o app, ela some. O PIN e o código de recuperação não trazem de volta. ' + FRASE_COPIA_ARQUIVO;
// Versão curta: convite (também depois de apagar) e terapia aberta.
export const TEXTO_AVISO_NAVEGADOR =
  'Sua terapia fica só neste aparelho. Limpar os dados do navegador, trocar de celular ou desinstalar o app apaga tudo, e o PIN e o código não recuperam isso. ' + FRASE_COPIA_ARQUIVO;

// Textos da cópia da terapia (E2-F3-H2, parte 1). Uma vez só, aqui.
export const TEXTOS_COPIA = {
  botao: 'Baixar cópia da terapia',
  sucessoTitulo: (nome) => `Cópia baixada: ${nome}`,
  sucesso1: 'Confira na pasta Downloads. Ela só abre com o código de recuperação (o do papel); o PIN não abre a cópia.',
  sucesso2: 'Guarde o arquivo fora do celular, se puder: por exemplo, mande para você mesma por e-mail ou leve para o computador. Uma cópia que fica só no celular some junto com ele.',
  sucesso3: 'Cópias antigas continuam abrindo com o código antigo, mesmo que você troque de código depois.',
  erro: 'Não consegui preparar a cópia. Sua terapia continua como estava.',
};
// Seta para baixo (desenho fixo do botão).
export const ICONE_BAIXAR = '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>';

// Se abrir/criar demorar mais que isto, o botão troca "Aguarde..." por "Abrindo..." (D52).
export const MS_ABRINDO = 1000;

// Cria um elemento com classe e texto (sempre textContent).
export function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

export function botao(texto, classe) {
  const b = el('button', classe, texto);
  b.type = 'button';
  return b;
}

// Título (recebe foco por código ao entrar no passo).
export function criarTitulo(texto) {
  const h1 = el('h1', 'titulo-terapia', texto);
  h1.tabIndex = -1;
  return h1;
}

// Título com ícone grande na frente (telas "Terapia protegida").
export function criarTituloComIcone(icone, texto) {
  const h1 = criarTitulo('');
  h1.append(criarIcone(icone, 'icone-grande'), el('span', '', texto));
  h1.className = 'titulo-terapia titulo-com-icone';
  return h1;
}

// Link "Apagar e recomeçar" (E2-F3-H3): discreto, sublinhado, alvo de 48 px, sempre abaixo de
// "Esqueci o PIN" e nunca ao lado de "Entrar". Só existe com a terapia trancada ou quebrada.
export function criarLinkApagar(aoTocar) {
  const b = botao('Apagar e recomeçar', 'botao-link botao-link-apagar');
  b.addEventListener('click', aoTocar);
  return b;
}

// Link-botão "Restaurar uma cópia" (E2-F3-H2, parte 2): 16 px, azul, sublinhado, alvo de 48 px,
// à esquerda, sempre com texto. Só existe com a terapia trancada, sem cofre ou quebrada.
export function criarLinkRestaurar(aoTocar, texto = 'Restaurar uma cópia') {
  const b = botao(texto, 'botao-link botao-link-restaurar');
  b.addEventListener('click', aoTocar);
  return b;
}

// Botão "Voltar" do cabeçalho (48 px).
export function criarVoltar(aoTocar) {
  const b = botao('', 'botao-voltar');
  b.setAttribute('aria-label', 'Voltar');
  b.append(criarIcone(ICONE_VOLTAR, 'icone-botao'), el('span', '', 'Voltar'));
  b.addEventListener('click', aoTocar);
  return b;
}

// Região de aviso (role=status, aria-live educado): fica SEMPRE no DOM, só o conteúdo muda.
// O texto traz ícone e palavras (nunca só a cor).
//   regiao.mostrar('texto')                         -> caixa com ⚠
//   regiao.mostrar('texto', { apoio, icone })       -> com uma 2ª linha e outro ícone (ex.: cadeado)
export function criarRegiaoAviso(id) {
  const regiao = el('div', 'regiao-aviso');
  regiao.id = id;
  regiao.setAttribute('role', 'status');
  regiao.setAttribute('aria-live', 'polite');
  regiao.mostrar = (texto, { apoio, icone = ICONE_AVISO, forte = false, classe = '' } = {}) => {
    if (!texto) { regiao.replaceChildren(); return; }
    const caixa = el('div', (forte ? 'aviso-pin aviso-forte' : 'aviso-pin') + (classe ? ' ' + classe : ''));
    const textos = el('div', 'textos-aviso');
    textos.append(el('span', '', texto));
    if (apoio) textos.append(el('p', 'apoio-aviso', apoio));
    caixa.append(criarIcone(icone, 'icone'), textos);
    regiao.replaceChildren(caixa);
  };
  return regiao;
}

// Caixa do aviso curto de limpar o navegador (mesmo estilo das outras caixas de aviso).
// Fica sempre visível, é só texto (textContent) e o ícone é decorativo.
// Com id, vira região role=status (terapia aberta); sem id, é uma caixa simples (convite).
export function criarAvisoNavegador(id) {
  if (id) {
    const regiao = criarRegiaoAviso(id);
    regiao.mostrar(TEXTO_AVISO_NAVEGADOR);
    return regiao;
  }
  const caixa = el('div', 'aviso-pin aviso-navegador');
  const textos = el('div', 'textos-aviso');
  textos.append(el('span', '', TEXTO_AVISO_NAVEGADOR));
  caixa.append(criarIcone(ICONE_AVISO, 'icone'), textos);
  return caixa;
}

// Campo de PIN: UM campo só, com 6 marcas decorativas e "N de 6 números".
// Devolve o bloco; bloco.campo é o <input>. campo.limpar() esvazia o campo.
export function criarCampoPin(rotulo, id, regiao) {
  const bloco = el('div', 'campo campo-pin');
  const label = el('label', '', rotulo);
  label.htmlFor = id;

  const marcas = el('div', 'marcas-pin');
  marcas.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < TAMANHO_PIN; i++) marcas.append(el('span', 'marca-pin'));

  const campo = document.createElement('input');
  campo.id = id;
  campo.type = 'password';
  campo.className = 'entrada-pin';
  campo.inputMode = 'numeric';
  campo.maxLength = TAMANHO_PIN;
  campo.setAttribute('pattern', '[0-9]*');
  campo.setAttribute('autocomplete', 'off');
  campo.setAttribute('autocorrect', 'off');
  campo.setAttribute('autocapitalize', 'off');
  campo.spellcheck = false;
  // Sem <form>, sem "name" e sem campo de usuário: o navegador não oferece salvar senha.

  const contagem = el('p', 'contagem-pin', `0 de ${TAMANHO_PIN} números`);
  contagem.id = id + '-contagem';
  campo.setAttribute('aria-describedby', contagem.id + ' ' + regiao.id);

  function atualizarMarcas() {
    const n = campo.value.length;
    [...marcas.children].forEach((m, i) => m.classList.toggle('cheia', i < n));
    contagem.textContent = `${n} de ${TAMANHO_PIN} números`;
  }
  // Letra ou espaço: não fica no campo e aparece o aviso.
  campo.addEventListener('input', () => {
    campo.classList.remove('com-erro'); // a borda de erro some na próxima tecla
    const limpo = somenteDigitos(campo.value);
    if (limpo !== campo.value) {
      campo.value = limpo;
      regiao.mostrar(MENSAGENS_PIN['nao-numerico']);
    }
    atualizarMarcas();
  });
  // Colado: só vale se for exatamente 6 números; senão recusa e limpa.
  campo.addEventListener('paste', (e) => {
    e.preventDefault();
    const colado = (e.clipboardData && e.clipboardData.getData('text')) || '';
    if (/^[0-9]{6}$/.test(colado)) {
      campo.value = colado;
      regiao.mostrar('');
    } else {
      campo.value = '';
      regiao.mostrar(/[^0-9]/.test(colado) ? MENSAGENS_PIN['nao-numerico'] : MENSAGENS_PIN.tamanho);
    }
    atualizarMarcas();
  });
  campo.limpar = () => { campo.value = ''; atualizarMarcas(); };

  bloco.append(label, marcas, campo, contagem);
  bloco.campo = campo;
  return bloco;
}

// Faixa de "pronto" (✓, fundo verde-claro) com um título em negrito e linhas de apoio, dentro de uma
// região role=status. Só textContent. Usada na cópia restaurada (E2-F3-H2, parte 2).
export function mostrarFaixaPronta(regiao, titulo, linhas) {
  const caixa = el('div', 'aviso-pin aviso-feito');
  const textos = el('div', 'textos-aviso');
  textos.append(el('span', 'titulo-aviso', titulo));
  for (const t of linhas) textos.append(el('p', 'apoio-aviso', t));
  caixa.append(criarIcone(ICONE_CHECK, 'icone'), textos);
  regiao.replaceChildren(caixa);
}

// Botão "Baixar cópia da terapia" + a faixa de sucesso/erro (E2-F3-H2, parte 1).
// Só entra nas telas com a terapia ABERTA. "baixar" devolve { ok, nome } (baixar-copia.js).
// Devolve { faixa, botao }: a tela põe a faixa e depois o botão, acima de "Trancar agora".
// A faixa fica SEMPRE no DOM (role=status) e só o conteúdo muda; não some sozinha.
export function criarBaixarCopia(baixar, id = 'aviso-copia') {
  const faixa = criarRegiaoAviso(id);
  const b = botao('', 'botao-secundario botao-largo botao-baixar-copia');
  b.append(criarIcone(ICONE_BAIXAR, 'icone-botao'), el('span', '', TEXTOS_COPIA.botao));
  b.addEventListener('click', () => {
    const r = baixar();
    if (r.ok) {
      const caixa = el('div', 'aviso-pin aviso-feito');
      const textos = el('div', 'textos-aviso');
      const titulo = el('span', '', TEXTOS_COPIA.sucessoTitulo(r.nome));
      titulo.className = 'titulo-aviso';
      textos.append(titulo);
      for (const t of [TEXTOS_COPIA.sucesso1, TEXTOS_COPIA.sucesso2, TEXTOS_COPIA.sucesso3]) {
        textos.append(el('p', 'apoio-aviso', t));
      }
      caixa.append(criarIcone(ICONE_CHECK, 'icone'), textos);
      faixa.replaceChildren(caixa);
    } else {
      faixa.mostrar(TEXTOS_COPIA.erro); // caixa com ⚠
    }
    b.focus(); // o foco fica no botão, nos dois casos
  });
  return { faixa, botao: b };
}
