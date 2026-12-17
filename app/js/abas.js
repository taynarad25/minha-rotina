// Barra de abas fixa embaixo + troca de tela.
// Cada aba é um <button> real (funciona com teclado e leitor de tela).
import { criarTela as criarDia } from './telas/dia.js';
import { criarTela as criarAreas } from './telas/areas.js';
import { criarTela as criarTerapia } from './telas/terapia.js';
import { criarTela as criarNova } from './telas/nova.js';
import { criarTela as criarProximas } from './telas/proximas.js';
import { criarTela as criarFeitas } from './telas/feitas.js';
import { criarTela as criarGerenciar } from './telas/gerenciar-areas.js';
import { criarTela as criarArea } from './telas/area.js';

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

  // ---- Subtelas: "Próximas" e "Tarefas feitas" (do Dia) e "Gerenciar áreas" (do Dia ou das Áreas) ----
  // Não são abas: a aba de onde se saiu continua marcada ("aba" guarda qual é).
  // Cada uma ganha uma entrada no histórico do navegador: o "voltar" do aparelho volta ao Dia
  // em vez de sair do app. Só uma subtela fica aberta por vez ("atual" guarda o nome dela).
  const subtelas = {
    proximas: { tela: criarProximas({ voltar: voltarDaSubtela, avisar }), botaoDia: 'botaoProximas' },
    feitas: { tela: criarFeitas({ voltar: voltarDaSubtela, avisar }), botaoDia: 'botaoFeitas' },
    gerenciar: { tela: criarGerenciar({ voltar: voltarDaSubtela, avisar }), botaoDia: 'botaoGerenciar' },
    // Tela de uma área (E1-F3-H1): só leitura; "Ver todas as tarefas feitas" abre o histórico por cima dela.
    area: { tela: criarArea({ voltar: voltarDaSubtela, abrirFeitas: () => abrirSubtela('feitas', 'areas') }), botaoDia: null },
  };
  for (const { tela } of Object.values(subtelas)) {
    tela.hidden = true;
    main.append(tela);
  }
  let atual = null;           // nome da subtela aberta ('proximas', 'feitas', 'gerenciar') ou null
  let abaDeOrigem = 'dia';    // aba que a subtela aberta deixou marcada ('dia' ou 'areas')
  let rolagemDia = 0;         // posição do Dia, para devolver ao voltar
  let ignorarPopstate = false; // true quando NÓS chamamos history.back() de propósito
  let areaAberta = null;       // id da área aberta na subtela 'area' (ou do "Sem área")
  let rolagemArea = 0;         // posição da tela da área, quando o histórico abre por cima dela

  // Prepara a subtela antes de mostrar. A 'area' precisa saber qual área abrir; o histórico
  // ('feitas') avisa de onde veio, para o botão Voltar dizer o destino certo.
  function prepararSubtela(nome, aba) {
    const tela = subtelas[nome].tela;
    if (nome === 'area') tela.definirArea(areaAberta);
    if (nome === 'feitas') tela.definirOrigem(aba === 'areas' ? 'Área' : 'Dia');
  }

  // "dados" é opcional: { areaId } para a subtela 'area'. Vai junto no histórico do navegador,
  // para o "voltar/avançar" do aparelho reabrir a mesma área.
  function abrirSubtela(nome, aba = 'dia', dados = {}) {
    if (atual) {
      // Já há uma subtela aberta (o histórico aberto por cima da tela da área): guarda a rolagem dela.
      rolagemArea = window.scrollY;
      subtelas[atual].tela.hidden = true;
    } else {
      rolagemDia = window.scrollY;
      telas[aba].hidden = true;
    }
    if (typeof dados.areaId === 'string') areaAberta = dados.areaId;
    atual = nome;
    abaDeOrigem = aba;
    history.pushState({ subtela: nome, aba, areaId: nome === 'area' ? areaAberta : undefined }, '');
    prepararSubtela(nome, aba);
    subtelas[nome].tela.hidden = false;
    subtelas[nome].tela.atualizar();
    window.scrollTo(0, 0);
    subtelas[nome].tela.titulo.focus({ preventScroll: true });
  }

  // Mostra a aba de origem de novo (rolagem mantida, foco no botão que abriu a subtela).
  function mostrarDiaDeSubtela() {
    const { tela, botaoDia } = subtelas[atual];
    const nomeAnterior = atual;
    const aba = abaDeOrigem;
    atual = null;
    tela.hidden = true;
    telas[aba].hidden = false;
    window.scrollTo(0, rolagemDia);
    const lendo = telas[aba].atualizar({ manterRolagem: true });
    // O Dia tem um botão para cada subtela; nas Áreas, o foco volta à linha da área (ou ao "Gerenciar").
    if (aba === 'dia') { telas.dia[botaoDia].focus({ preventScroll: true }); return; }
    if (nomeAnterior === 'area') {
      // A lista de Áreas é redesenhada ao ler os dados: o foco só pode ir à linha depois disso.
      Promise.resolve(lendo).then(() => telas.areas.focarLinha(areaAberta));
    } else {
      telas.areas.botaoGerenciar.focus({ preventScroll: true });
    }
  }

  // Botão Voltar e aba Dia: voltam pelo histórico (o popstate faz o resto).
  function voltarDaSubtela() {
    history.back();
  }

  window.addEventListener('popstate', (e) => {
    if (ignorarPopstate) { ignorarPopstate = false; return; }
    const nomeNoEstado = e.state && e.state.subtela;
    if (atual === 'feitas' && nomeNoEstado === 'area' && abaDeOrigem === 'areas') {
      // Voltou do histórico para a tela da área (que estava logo abaixo no histórico).
      subtelas.feitas.tela.hidden = true;
      atual = 'area';
      prepararSubtela('area', 'areas');
      subtelas.area.tela.hidden = false;
      subtelas.area.tela.atualizar();
      window.scrollTo(0, rolagemArea);
      subtelas.area.tela.titulo.focus({ preventScroll: true });
    } else if (atual && nomeNoEstado !== atual) mostrarDiaDeSubtela();
    else if (!atual && nomeNoEstado && subtelas[nomeNoEstado]) reabrirSubtelaPeloHistorico(nomeNoEstado, e.state.aba === 'areas' ? 'areas' : 'dia', e.state.areaId);
  });
  // "Avançar" do aparelho até uma subtela: abre sem criar outra entrada no histórico.
  function reabrirSubtelaPeloHistorico(nome, abaMarcada, idDaArea) {
    if (nome === 'area') areaAberta = typeof idDaArea === 'string' ? idDaArea : null;
    prepararSubtela(nome, abaMarcada);
    rolagemDia = 0; // a aba de origem não estava na tela: ao voltar, começa do topo
    atual = nome;
    abaDeOrigem = abaMarcada;
    // Esconde TODAS as telas (o "Avançar" pode vir de outra aba) e marca a aba de origem.
    for (const aba of ABAS) {
      telas[aba.id].hidden = true;
      if (aba.id === abaMarcada) botoes[aba.id].setAttribute('aria-current', 'page');
      else botoes[aba.id].removeAttribute('aria-current');
    }
    subtelas[nome].tela.hidden = false;
    subtelas[nome].tela.atualizar();
    window.scrollTo(0, 0);
  }
  // Ao carregar a página, descarta um estado de subtela que sobrou de antes de recarregar.
  history.replaceState(null, '');

  for (const aba of ABAS) {
    // Tela: fica escondida (atributo hidden) até a aba ser tocada.
    const tela = aba.criar({
      avisar,
      irParaDia: () => abrir('dia'),
      abrirProximas: () => abrirSubtela('proximas'),
      abrirFeitas: () => abrirSubtela('feitas'),
      abrirGerenciar: () => abrirSubtela('gerenciar', aba.id), // Dia ou Áreas
      abrirArea: (areaId) => abrirSubtela('area', 'areas', { areaId }),
    });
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
    if (atual) {
      if (id === abaDeOrigem) { voltarDaSubtela(); return; } // a aba marcada, dentro de uma subtela = voltar
      // Outra aba: sai da subtela e consome a entrada do histórico sem reagir ao popstate.
      subtelas[atual].tela.hidden = true;
      atual = null;
      ignorarPopstate = true;
      history.back();
    }
    // A tela que está saindo pode ter algo a descartar (ex.: PIN e código da Terapia, na memória).
    for (const aba of ABAS) {
      if (aba.id !== id && !telas[aba.id].hidden && typeof telas[aba.id].aoSair === 'function') telas[aba.id].aoSair();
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
