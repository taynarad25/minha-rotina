// Barra de abas fixa embaixo + troca de tela.
// Cada aba é um <button> real (funciona com teclado e leitor de tela).
import { criarTela as criarDia } from './telas/dia.js';
import { criarTela as criarAreas } from './telas/areas.js';
import { criarTela as criarTerapia } from './telas/terapia.js';
import { criarTela as criarNova } from './telas/nova.js';
import { criarTela as criarProximas } from './telas/proximas.js';

// Ícones de traço simples (SVG inline). O texto ao lado diz o nome; o ícone é só enfeite.
const ICONES = {
  dia: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  areas: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  terapia: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
  nova: '<path d="M12 5v14M5 12h14"/>',
};

const ABAS = [
  { id: 'dia', nome: 'Dia', criar: criarDia },
  { id: 'areas', nome: 'Áreas', criar: criarAreas },
  { id: 'terapia', nome: 'Terapia', criar: criarTerapia },
  { id: 'nova', nome: 'Nova', criar: criarNova, destaque: true },
];

// Monta as telas dentro de <main> e a barra dentro de <nav>, e abre a aba Dia.
export function iniciarAbas(main, nav) {
  const botoes = {};
  const telas = {};

  // Aviso curto ("Tarefa salva.") logo antes da barra de abas. Some sozinho (3 s, ou o tempo pedido).
  // O <span role="status"> fica SEMPRE no DOM (só o texto muda): assim o leitor de tela
  // anuncia as mudanças. Escondido, o aviso só fica invisível (classe so-leitor), sem display:none.
  // Pode levar um botão de ação, separado do texto (ex.: "Desfazer"):
  //   avisar('Marcado como feito.', { acao: 'Desfazer', aoAcionar: () => ..., duracao: 5000 })
  // Só existe UM aviso por vez: um aviso novo troca o anterior (por isso o "Desfazer"
  // só vale para a última ação; não há pilha de avisos).
  const aviso = document.createElement('div');
  aviso.className = 'aviso-curto so-leitor';
  const textoAviso = document.createElement('span');
  textoAviso.setAttribute('role', 'status');
  const botaoAviso = document.createElement('button');
  botaoAviso.type = 'button';
  botaoAviso.className = 'botao-aviso';
  botaoAviso.hidden = true;
  aviso.append(textoAviso, botaoAviso);
  // Na ordem do DOM fica depois das telas e antes da barra de abas (Tab chega nele logo depois dos cartões).
  nav.before(aviso);
  let relogio = null;
  let acaoAtual = null;
  function esconderAviso() {
    aviso.classList.add('so-leitor');
    textoAviso.textContent = '';
    botaoAviso.textContent = '';
    botaoAviso.hidden = true;
    acaoAtual = null;
  }
  // Agenda o sumiço. Se o foco estiver dentro do aviso, espera e tenta de novo.
  function agendarSumico(duracao) {
    clearTimeout(relogio);
    relogio = setTimeout(() => {
      if (aviso.contains(document.activeElement)) agendarSumico(1000);
      else esconderAviso();
    }, duracao);
  }
  botaoAviso.addEventListener('click', () => {
    const fazer = acaoAtual;
    clearTimeout(relogio);
    esconderAviso();
    if (fazer) fazer();
  });
  function avisar(texto, { acao = null, aoAcionar = null, duracao = 3000 } = {}) {
    textoAviso.textContent = texto;
    acaoAtual = acao && aoAcionar ? aoAcionar : null;
    botaoAviso.hidden = !acaoAtual;
    botaoAviso.textContent = acaoAtual ? acao : '';
    aviso.classList.remove('so-leitor');
    agendarSumico(duracao);
    // Devolve o botão da ação (ex.: Desfazer) para a tela poder levar o foco até ele; ou null.
    return acaoAtual ? botaoAviso : null;
  }

  // ---- Subtela "Próximas" (não é uma aba; a aba Dia continua marcada) ----
  // Ela ganha uma entrada no histórico do navegador: o "voltar" do aparelho volta ao Dia
  // em vez de sair do app.
  const proximas = criarProximas({ voltar: voltarDeProximas, avisar });
  proximas.hidden = true;
  main.append(proximas);
  let emProximas = false;
  let rolagemDia = 0;         // posição do Dia, para devolver ao voltar
  let ignorarPopstate = false; // true quando NÓS chamamos history.back() de propósito

  function abrirProximas() {
    rolagemDia = window.scrollY;
    emProximas = true;
    history.pushState({ proximas: true }, '');
    telas.dia.hidden = true;
    proximas.hidden = false;
    proximas.atualizar();
    window.scrollTo(0, 0);
    proximas.titulo.focus({ preventScroll: true });
  }

  // Mostra o Dia de novo (rolagem mantida, foco no botão "Ver próximas tarefas").
  function mostrarDiaDeProximas() {
    emProximas = false;
    proximas.hidden = true;
    telas.dia.hidden = false;
    window.scrollTo(0, rolagemDia);
    telas.dia.atualizar({ manterRolagem: true });
    telas.dia.botaoProximas.focus({ preventScroll: true });
  }

  // Botão Voltar e aba Dia: voltam pelo histórico (o popstate faz o resto).
  function voltarDeProximas() {
    history.back();
  }

  window.addEventListener('popstate', (e) => {
    if (ignorarPopstate) { ignorarPopstate = false; return; }
    if (emProximas && !(e.state && e.state.proximas)) mostrarDiaDeProximas();
    else if (!emProximas && e.state && e.state.proximas) reabrirProximasPeloHistorico();
  });
  // "Avançar" do aparelho até Próximas: abre sem criar outra entrada no histórico.
  function reabrirProximasPeloHistorico() {
    rolagemDia = 0; // o Dia não estava na tela: ao voltar, começa do topo
    emProximas = true;
    // Esconde TODAS as telas (o "Avançar" pode vir de outra aba) e marca a aba Dia.
    for (const aba of ABAS) {
      telas[aba.id].hidden = true;
      if (aba.id === 'dia') botoes[aba.id].setAttribute('aria-current', 'page');
      else botoes[aba.id].removeAttribute('aria-current');
    }
    proximas.hidden = false;
    proximas.atualizar();
    window.scrollTo(0, 0);
  }
  // Ao carregar a página, descarta um estado "proximas" que sobrou de antes de recarregar.
  history.replaceState(null, '');

  for (const aba of ABAS) {
    // Tela: fica escondida (atributo hidden) até a aba ser tocada.
    const tela = aba.criar({ avisar, irParaDia: () => abrir('dia'), abrirProximas });
    tela.hidden = true;
    main.append(tela);
    telas[aba.id] = tela;

    // Botão da barra. O SVG é um texto fixo nosso (não vem do usuário), então é seguro.
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'aba' + (aba.destaque ? ' aba-destaque' : '');
    const icone = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icone.setAttribute('viewBox', '0 0 24 24');
    icone.setAttribute('aria-hidden', 'true'); // o texto já descreve o botão
    icone.innerHTML = ICONES[aba.id];
    const rotulo = document.createElement('span');
    rotulo.textContent = aba.nome;
    botao.append(icone, rotulo);
    botao.addEventListener('click', () => abrir(aba.id));
    nav.append(botao);
    botoes[aba.id] = botao;
  }

  // Mostra só a tela escolhida e marca a aba ativa com aria-current.
  function abrir(id) {
    if (emProximas) {
      if (id === 'dia') { voltarDeProximas(); return; } // aba Dia dentro de Próximas = voltar
      // Outra aba: sai de Próximas e consome a entrada do histórico sem reagir ao popstate.
      emProximas = false;
      proximas.hidden = true;
      ignorarPopstate = true;
      history.back();
    }
    for (const aba of ABAS) {
      const ativa = aba.id === id;
      telas[aba.id].hidden = !ativa;
      if (ativa) botoes[aba.id].setAttribute('aria-current', 'page');
      else botoes[aba.id].removeAttribute('aria-current');
    }
    // Telas que sabem se atualizar (a do Dia) releem os dados toda vez que são abertas.
    if (typeof telas[id].atualizar === 'function') telas[id].atualizar();
    window.scrollTo(0, 0);
  }

  abrir('dia'); // o app sempre abre na aba Dia
}
