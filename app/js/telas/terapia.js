// Tela "Terapia" (E2-F2-H1): convite, explicação, criar o PIN, anotar o código de
// recuperação e "Terapia protegida". O "cérebro" dos passos mora em
// terapia/fluxo-criar.js (sem tela, testado no Node); aqui só desenhamos o passo atual.
//
// Regras de segurança desta tela (docs/terapia-seguranca.md):
//  - PIN e código ficam só na memória do fluxo; nada vai para localStorage, URL, title ou console;
//  - todo texto entra com textContent (innerHTML só em criarIcone, com desenhos fixos);
//  - o código nunca é campo de formulário, não tem botão de copiar e não é selecionável;
//  - sair da aba, esconder o app ou recarregar descarta tudo (o código seguinte é novo).
import { criarFluxo, MENSAGENS } from '../terapia/fluxo-criar.js';
import { criarCofre, estadoDoCofre, trancar } from '../terapia/cofre.js';
import { MENSAGENS_PIN, TAMANHO_PIN, somenteDigitos } from '../terapia/pin-regras.js';
import { criarIcone } from './icone.js';
import { criarFolha, criarBotaoFolha } from './componentes-folha.js';

// Desenhos fixos (traço simples, como os outros ícones do app).
const ICONE_AVISO = '<path d="M12 3L2 20h20z"/><path d="M12 10v4.5M12 17v.5"/>';
const ICONE_VOLTAR = '<path d="M15 6l-6 6 6 6"/>';
const ICONE_CADEADO = '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>';
const ICONE_CHECK = '<path d="M5 12.5l4.5 4.5L19 7.5"/>';
const ICONES_BLOCOS = {
  pin: '<circle cx="8" cy="12" r="3"/><path d="M11 12h9M17 12v3M20 12v2"/>',
  protege: '<path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z"/>',
  codigo: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  perda: '<path d="M12 3L2 20h20z"/><path d="M12 10v4.5M12 17v.5"/>',
};

// Se criar o cofre demorar mais que isto, o botão troca "Aguarde..." por "Abrindo...".
const MS_ABRINDO = 1000;

// Cria um elemento com classe e texto (sempre textContent).
function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

function botao(texto, classe) {
  const b = el('button', classe, texto);
  b.type = 'button';
  return b;
}

export function criarTela({ irParaDia } = {}) {
  const secao = document.createElement('section');
  secao.className = 'tela-terapia';

  // Os passos moram aqui; a tela só liga o cofre de verdade.
  const fluxo = criarFluxo({ criarCofre, trancar });
  let ocupada = false; // true enquanto o cofre está sendo criado (esperando "Aguarde...")

  // ---------- Peças pequenas ----------

  // Título (recebe foco por código ao entrar no passo).
  function criarTitulo(texto) {
    const h1 = el('h1', 'titulo-terapia', texto);
    h1.tabIndex = -1;
    return h1;
  }

  // Botão "Voltar" do cabeçalho (48 px).
  function criarVoltar(aoTocar) {
    const b = botao('', 'botao-voltar');
    b.setAttribute('aria-label', 'Voltar');
    b.append(criarIcone(ICONE_VOLTAR, 'icone-botao'), el('span', '', 'Voltar'));
    b.addEventListener('click', aoTocar);
    return b;
  }

  // Região de aviso (role=status): fica SEMPRE no DOM, só o conteúdo muda.
  // O texto traz ícone ⚠ e palavras (nunca só a cor).
  function criarRegiaoAviso(id) {
    const regiao = el('div', 'regiao-aviso');
    regiao.id = id;
    regiao.setAttribute('role', 'status');
    regiao.mostrar = (texto) => {
      if (!texto) { regiao.replaceChildren(); return; }
      const caixa = el('div', 'aviso-pin');
      caixa.append(criarIcone(ICONE_AVISO, 'icone'), el('span', '', texto));
      regiao.replaceChildren(caixa);
    };
    return regiao;
  }

  // Campo de PIN: UM campo só, com 6 marcas decorativas e "N de 6 números".
  function criarCampoPin(rotulo, id, regiao) {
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

  // ---------- Telas dos passos ----------

  // 1. Convite (sem cofre).
  function desenharConvite() {
    const h1 = criarTitulo('Terapia');
    const texto = el('p', 'texto-grande', 'Um lugar só seu para anotar como você está e o que levar para a sessão.');
    const apoio = el('p', 'apoio-terapia', 'Antes de começar, vamos proteger com um PIN.');
    const b = botao('Proteger minha terapia', 'botao-salvar botao-largo');
    b.addEventListener('click', () => { fluxo.iniciar(); desenhar(true); });
    secao.append(h1, texto, apoio, b);
    return h1;
  }

  // 10. Cofre já existe (trancado, provisório até a E2-F2-H2). Sem botão de criar.
  function desenharTrancada() {
    const h1 = criarTitulo('Terapia');
    const linha = el('p', 'linha-trancada');
    linha.append(criarIcone(ICONE_CADEADO, 'icone-grande'), el('span', '', 'Terapia protegida'));
    secao.append(h1, linha, el('p', 'apoio-terapia', 'Entrar com o PIN chega em breve.'));
    return h1;
  }

  // Cofre ilegível: nada é apagado nem sobrescrito.
  function desenharQuebrada() {
    const h1 = criarTitulo('Terapia');
    secao.append(h1, el('p', 'texto-grande', 'Não foi possível ler os dados da terapia neste aparelho. Nada foi apagado.'));
    return h1;
  }

  // 2. Como funciona a proteção.
  function desenharExplicacao() {
    const voltar = criarVoltar(() => sairDoFluxo());
    const h1 = criarTitulo('Como funciona a proteção');
    const lista = el('div', 'blocos-explicacao');
    const blocos = [
      ['pin', 'O PIN', 'É uma senha de 6 números, só sua. Você vai digitá-lo para abrir a terapia.'],
      ['protege', 'O que ele protege', 'Sua terapia fica protegida por PIN e criptografia no aparelho. O PIN protege contra quem mexe no app, não contra quem copia os arquivos do navegador.'],
      ['codigo', 'O código de recuperação', 'Depois do PIN, você vai anotar um código no papel. Ele serve se você esquecer o PIN ou trocar de celular.'],
      ['perda', 'Se perder os dois', 'Sem o PIN, sem o código e sem uma cópia, a terapia não pode ser recuperada. Por isso o papel é importante.'],
    ];
    for (const [icone, titulo, frase] of blocos) {
      const b = el('div', 'bloco-explicacao');
      const textos = el('div', 'textos-bloco');
      textos.append(el('h2', '', titulo), el('p', '', frase));
      b.append(criarIcone(ICONES_BLOCOS[icone], 'icone-grande'), textos);
      lista.append(b);
    }
    const continuar = botao('Continuar', 'botao-salvar botao-largo');
    continuar.addEventListener('click', () => { fluxo.continuar(); desenhar(true); });
    const agoraNao = botao('Agora não', 'botao-secundario botao-largo');
    agoraNao.addEventListener('click', () => sairDoFluxo());
    secao.append(voltar, h1, lista, continuar, agoraNao);
    return h1;
  }

  // 3. e 4. Escolher e confirmar o PIN (mesma montagem, textos diferentes).
  function desenharPin(confirmar) {
    const voltar = criarVoltar(() => { fluxo.voltar(); desenhar(true); });
    const h1 = criarTitulo(confirmar ? 'Digite o PIN de novo' : 'Escolha seu PIN');
    const apoio = el('p', 'texto-apoio',
      confirmar ? 'Só para ter certeza.' : 'Use 6 números que você lembre, mas que outra pessoa não adivinhe.');
    const regiao = criarRegiaoAviso(confirmar ? 'aviso-confirmar' : 'aviso-pin');
    const bloco = criarCampoPin(confirmar ? 'Repita o PIN' : 'PIN de 6 números', confirmar ? 'pin-confirmar' : 'pin-novo', regiao);
    const campo = bloco.campo;
    const continuar = botao('Continuar', 'botao-salvar botao-largo');

    function enviar() {
      const texto = campo.value;
      const r = confirmar ? fluxo.enviarConfirmacao(texto) : fluxo.enviarPin(texto);
      if (r.ok) { desenhar(true); return; }
      regiao.mostrar(MENSAGENS_PIN[r.motivo]);
      // PIN fácil demais ou diferente: limpa o campo. Incompleto: deixa o que já digitou.
      if (r.motivo !== 'tamanho') campo.limpar();
      campo.focus();
    }
    continuar.addEventListener('click', enviar);
    campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); enviar(); } });

    secao.append(voltar, h1, apoio, bloco, regiao, continuar);
    return campo;
  }

  // 6. Código em tela cheia (aparece uma única vez).
  function desenharCodigo() {
    const h1 = criarTitulo('Seu código de recuperação');
    const apoio = el('p', 'texto-apoio',
      'Anote este código no papel, agora. Guarde como guarda um documento importante. Quem tiver o código abre sua terapia sem o PIN.');

    // Caixa do código: NÃO é campo de formulário e não deixa selecionar (CSS).
    const caixa = el('div', 'codigo-recuperacao');
    caixa.setAttribute('role', 'group');
    caixa.setAttribute('aria-label', 'Código de recuperação, 6 grupos de 4 caracteres');
    const grupos = fluxo.obterCodigo().match(/.{4}/g);
    grupos.forEach((letras, i) => {
      const g = el('div', 'grupo-codigo');
      g.setAttribute('role', 'group');
      g.setAttribute('aria-label', `Grupo ${i + 1}: ${letras.split('').join(', ')}`);
      // O que se vê fica escondido do leitor de tela; ele lê o rótulo, letra por letra.
      const numero = el('span', 'grupo-numero', String(i + 1));
      const texto = el('span', 'grupo-letras', letras);
      numero.setAttribute('aria-hidden', 'true');
      texto.setAttribute('aria-hidden', 'true');
      g.append(numero, texto);
      caixa.append(g);
    });

    const aviso = el('div', 'aviso-pin aviso-forte');
    aviso.append(criarIcone(ICONE_AVISO, 'icone'),
      el('span', '', 'Sem o PIN, sem o código e sem cópia, a terapia não se recupera.'));
    const nota = el('p', 'texto-apoio', 'Não tire print nem salve no celular. Este código aparece só esta vez.');

    const barra = el('div', 'barra-fim-tela');
    const anotei = botao('Anotei, continuar', 'botao-salvar botao-largo');
    anotei.addEventListener('click', () => { fluxo.anotei(); desenhar(true); });
    const cancelar = botao('Cancelar e voltar', 'botao-secundario botao-largo');
    cancelar.addEventListener('click', () => perguntarSair(cancelar));
    barra.append(anotei, cancelar);

    const coluna = el('div', 'coluna-cheia');
    coluna.append(h1, apoio, caixa, aviso, nota, barra);
    secao.append(coluna);
    return h1;
  }

  // 7. Digitar o código de volta (também mostra "Aguarde..." e a falha ao proteger).
  function desenharConferir(falhou) {
    const h1 = criarTitulo(falhou ? 'Não foi possível proteger' : 'Digite o código para conferir');
    const regiao = criarRegiaoAviso('aviso-codigo');
    const barra = el('div', 'barra-fim-tela');
    const coluna = el('div', 'coluna-cheia');
    let foco = h1;

    // Botão principal com "Aguarde..." / "Abrindo..." (desligado, sem toque duplo).
    const principal = botao(falhou ? 'Tentar de novo' : 'Confirmar código', 'botao-salvar botao-largo');
    const secundario = botao(falhou ? 'Cancelar' : 'Voltar', 'botao-secundario botao-largo');
    // Espera pela criação do cofre e mostra o resultado.
    async function criar(acao, campo) {
      if (ocupada) return;
      ocupada = true;
      principal.disabled = true;
      secundario.disabled = true;
      if (campo) campo.disabled = true;
      principal.textContent = 'Aguarde...';
      regiao.mostrar('');
      const relogio = setTimeout(() => { principal.textContent = 'Abrindo...'; }, MS_ABRINDO);
      const r = await acao();
      clearTimeout(relogio);
      ocupada = false;
      if (r.ok || r.motivo === 'falha' || r.motivo === 'ja-existe') { desenhar(true); return; } // pronto, falha ou cofre já existente (volta a 'Terapia protegida')
      principal.disabled = false;
      secundario.disabled = false;
      principal.textContent = 'Confirmar código';
      if (campo) { campo.disabled = false; campo.focus(); }
      regiao.mostrar(MENSAGENS[r.motivo]);
    }

    if (falhou) {
      const aviso = el('div', 'aviso-pin');
      aviso.append(criarIcone(ICONE_AVISO, 'icone'), el('span', '', MENSAGENS.falha));
      regiao.append(aviso);
      principal.addEventListener('click', () => criar(() => fluxo.tentarDeNovo(), null));
      secundario.addEventListener('click', () => sairDoFluxo());
      coluna.append(h1, regiao);
    } else {
      const apoio = el('p', 'texto-apoio', 'Olhe o papel e digite o código aqui. Assim sabemos que você o anotou certo.');
      const bloco = el('div', 'campo');
      const label = el('label', '', 'Código de recuperação');
      label.htmlFor = 'codigo-volta';
      const campo = document.createElement('input');
      campo.id = 'codigo-volta';
      campo.type = 'password'; // letras escondidas enquanto digita
      campo.className = 'entrada-codigo';
      campo.maxLength = 40;
      campo.setAttribute('autocomplete', 'off');
      campo.setAttribute('autocorrect', 'off');
      campo.setAttribute('autocapitalize', 'off');
      campo.spellcheck = false;
      const ajuda = el('p', 'texto-apoio', 'As letras ficam escondidas enquanto você digita. Pode digitar com ou sem espaços.');
      ajuda.id = 'ajuda-codigo';
      campo.setAttribute('aria-describedby', 'ajuda-codigo aviso-codigo');
      bloco.append(label, campo, ajuda);
      const enviar = () => criar(() => fluxo.conferirCodigo(campo.value), campo);
      principal.addEventListener('click', enviar);
      campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); enviar(); } });
      secundario.addEventListener('click', () => perguntarRecomecar(secundario));
      coluna.append(h1, apoio, bloco, regiao);
      foco = campo;
    }
    barra.append(principal, secundario);
    coluna.append(barra);
    secao.append(coluna);
    return foco;
  }

  // 9. Terapia protegida (provisório).
  function desenharPronta() {
    const caixa = el('div', 'caixa-pronta');
    const h1 = criarTitulo('');
    h1.append(criarIcone(ICONE_CHECK, 'icone-grande'), el('span', '', 'Terapia protegida'));
    h1.className = 'titulo-terapia titulo-com-icone';
    const texto = el('p', 'texto-apoio',
      'Sua terapia agora está protegida por PIN e criptografia no aparelho. Registrar o dia chega nas próximas etapas. Por enquanto, não guarde nada de verdade aqui.');
    const ir = botao('Ir para o Dia', 'botao-secundario botao-largo');
    ir.addEventListener('click', () => { if (irParaDia) irParaDia(); });
    caixa.append(h1, texto, ir);
    secao.append(caixa);
    return h1;
  }

  // ---------- Folhas de pergunta ----------

  // Monta uma folha com título, texto e dois botões. O primeiro recebe o foco.
  function perguntar({ titulo, texto, continuar, sair, focoAoFechar, aoSair }) {
    const f = criarFolha({
      focoAoFechar,
      estaOcupada: () => false,
      aoFechar: (resultado) => { if (resultado === 'sair') aoSair(); },
    });
    const h2 = el('h2', 'titulo-confirma', titulo);
    const p = el('p', 'texto-apoio', texto);
    const ficar = criarBotaoFolha(continuar, 'botao-salvar');
    const ir = criarBotaoFolha(sair, 'botao-neutro');
    ficar.addEventListener('click', () => f.fechar('cancelou'));
    ir.addEventListener('click', () => f.fechar('sair'));
    const botoes = el('div', 'botoes-folha botoes-empilham');
    botoes.append(ficar, ir);
    f.folha.setAttribute('aria-label', titulo);
    f.folha.append(h2, p, botoes);
    f.abrir(ficar);
  }

  function perguntarSair(origem) {
    perguntar({
      titulo: 'Sair sem proteger?',
      texto: 'Nada foi guardado e este código será descartado.',
      continuar: 'Continuar aqui',
      sair: 'Sair',
      focoAoFechar: origem,
      aoSair: () => sairDoFluxo(),
    });
  }

  function perguntarRecomecar(origem) {
    perguntar({
      titulo: 'Voltar e recomeçar?',
      texto: 'Se você voltar, vamos criar um código novo e este deixa de valer. Anote o novo no papel.',
      continuar: 'Continuar digitando',
      sair: 'Voltar e recomeçar',
      focoAoFechar: origem,
      aoSair: () => { fluxo.recomecar(); desenhar(true); },
    });
  }

  // ---------- Desenho geral ----------

  // Tela cheia (passos do código): cobre a barra de abas e trava o que está por trás.
  function travarFundo(travar) {
    secao.classList.toggle('tela-cheia', travar);
    document.body.classList.toggle('tela-cheia-aberta', travar);
    for (const alvo of [document.getElementById('abas'), document.querySelector('.convite-instalar')]) {
      if (alvo) alvo.inert = travar;
    }
  }

  // Descarta tudo e volta ao convite (ou ao estado do cofre).
  function sairDoFluxo() {
    fluxo.cancelar();
    desenhar(true);
  }

  // Redesenha o passo atual. "focar" leva o foco ao título ou ao primeiro campo.
  function desenhar(focar) {
    const passo = fluxo.obterPasso();
    const cheia = ['codigo', 'conferir', 'criando', 'falha'].includes(passo);
    travarFundo(cheia);
    secao.replaceChildren(); // o código, se estava na tela, sai do DOM aqui
    let alvo;
    if (passo === 'explicacao') alvo = desenharExplicacao();
    else if (passo === 'pin') alvo = desenharPin(false);
    else if (passo === 'confirmar') alvo = desenharPin(true);
    else if (passo === 'codigo') alvo = desenharCodigo();
    else if (passo === 'conferir' || passo === 'criando') alvo = desenharConferir(false);
    else if (passo === 'falha') alvo = desenharConferir(true);
    else if (passo === 'pronto') alvo = desenharPronta();
    else {
      const estado = estadoDoCofre();
      if (estado === 'nenhum') alvo = desenharConvite();
      else if (estado === 'ok') alvo = desenharTrancada();
      else alvo = desenharQuebrada();
    }
    if (focar && alvo) alvo.focus({ preventScroll: true });
    if (cheia) window.scrollTo(0, 0);
  }

  // Esc = "Voltar" do passo (nos passos do código, abre a pergunta).
  // Ouvimos o documento todo (e não só a seção) porque o foco pode estar no <body>.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || ocupada || secao.hidden || !fluxo.estaAtivo()) return;
    if (document.body.classList.contains('folha-aberta')) return; // a folha cuida do próprio Esc
    const passo = fluxo.obterPasso();
    if (passo === 'explicacao') sairDoFluxo();
    else if (passo === 'pin' || passo === 'confirmar') { fluxo.voltar(); desenhar(true); }
    else if (passo === 'codigo') perguntarSair(secao.querySelector('.botao-secundario'));
    else if (passo === 'conferir') perguntarRecomecar(secao.querySelector('.botao-secundario'));
  });

  // Esconder o app (trocar de app, bloquear a tela, fechar a aba) descarta o que estava
  // em andamento. Usamos 3 avisos do navegador, porque nem todo aparelho dispara o mesmo.
  function descartarSeAtivo() {
    // Se o cofre está sendo criado (ocupada), não cancela: igual ao aoSair.
    if (ocupada) return;
    if (fluxo.estaAtivo()) {
      fluxo.cancelar();
      desenhar(false);
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') descartarSeAtivo();
  });
  // Ao sair da página (inclusive indo para o cache de "voltar").
  window.addEventListener('pagehide', descartarSeAtivo);
  // Ao voltar do cache de "voltar/avançar", nada do fluxo anterior pode reaparecer.
  window.addEventListener('pageshow', (e) => { if (e.persisted) descartarSeAtivo(); });

  // Chamado pelo abas.js ao abrir a aba. Não mexe no que está em andamento.
  secao.atualizar = () => {
    if (fluxo.estaAtivo()) return;
    desenhar(false);
  };
  // Chamado pelo abas.js ao sair da aba: descarta PIN e código.
  secao.aoSair = () => {
    if (ocupada) return; // a gravação já começou (o código já foi conferido)
    fluxo.cancelar();
    desenhar(false);
  };

  desenhar(false);
  return secao;
}
