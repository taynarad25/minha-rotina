// Barra de abas fixa embaixo + troca de tela.
// Cada aba é um <button> real (funciona com teclado e leitor de tela).
import { criarTela as criarDia } from './telas/dia.js';
import { criarTela as criarAreas } from './telas/areas.js';
import { criarTela as criarTerapia } from './telas/terapia.js';
import { criarTela as criarNova } from './telas/nova.js';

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

  // Aviso curto ("Tarefa salva.") acima das abas. Some sozinho (3 s, ou o tempo pedido).
  // role=status faz o leitor de tela anunciar o texto.
  // Opcionalmente leva um botão de ação (ex.: "Desfazer"):
  //   avisar('Marcado como feito.', { acao: 'Desfazer', aoAcionar: () => ..., duracao: 5000 })
  const aviso = document.createElement('div');
  aviso.className = 'aviso-curto';
  aviso.setAttribute('role', 'status');
  const textoAviso = document.createElement('span');
  const botaoAviso = document.createElement('button');
  botaoAviso.type = 'button';
  botaoAviso.className = 'botao-aviso';
  botaoAviso.hidden = true;
  aviso.append(textoAviso, botaoAviso);
  document.body.append(aviso);
  let relogio = null;
  let acaoAtual = null;
  function esconderAviso() {
    aviso.classList.remove('visivel');
    textoAviso.textContent = '';
    botaoAviso.hidden = true;
    acaoAtual = null;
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
    if (acaoAtual) botaoAviso.textContent = acao;
    aviso.classList.add('visivel');
    clearTimeout(relogio);
    relogio = setTimeout(esconderAviso, duracao);
  }

  for (const aba of ABAS) {
    // Tela: fica escondida (atributo hidden) até a aba ser tocada.
    const tela = aba.criar({ avisar, irParaDia: () => abrir('dia') });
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
