// Faixa "Instale o app" (E1-F4-H2), fixa logo acima da barra de abas.
// A decisão de mostrar ou não vem de ../instalar-convite.js (lógica pura, com testes).
import { decidirConvite, ehIphoneSafari, lerDispensado, gravarDispensado } from '../instalar-convite.js';

const TEXTO_ANDROID = 'Instale o app para abrir a rotina com um toque.';
const TEXTO_IPHONE = 'No iPhone: toque em Compartilhar e depois em Adicionar à Tela de Início.';

// Está aberto como app instalado? (Android: display-mode; iPhone: navigator.standalone)
function estaInstalado() {
  return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
}

// Deve ser chamado cedo (no main.js), porque o navegador pode disparar
// "beforeinstallprompt" antes da página terminar de carregar.
// "antesDe" é o elemento (a barra de abas) que fica logo depois da faixa.
export function criarConvite({ antesDe }) {
  let eventoDeInstalar = null; // guardado para o botão "Instalar" chamar prompt() depois
  let faixa = null;            // a faixa na tela (ou null)
  let campoEmFoco = false;     // true enquanto o teclado está aberto em um campo de texto

  // Mede a altura da faixa e passa para o CSS (a CSP não aceita estilo inline no HTML,
  // mas setProperty é permitido). Sem faixa, volta a 0.
  function atualizarAltura() {
    const altura = faixa && !faixa.hidden ? faixa.offsetHeight : 0;
    document.documentElement.style.setProperty('--altura-convite', altura + 'px');
  }

  // Tira a faixa. Se o foco estava nela, devolve à aba atual (para o teclado não se perder).
  function remover() {
    if (!faixa) return;
    const tinhaFoco = faixa.contains(document.activeElement);
    faixa.remove();
    faixa = null;
    atualizarAltura();
    if (tinhaFoco) {
      const aba = document.querySelector('#abas [aria-current="page"]') || document.querySelector('#abas button');
      if (aba) aba.focus();
    }
  }

  function dispensar() {
    gravarDispensado(window.localStorage);
    remover();
  }

  async function instalar() {
    if (!eventoDeInstalar) return;
    const evento = eventoDeInstalar;
    eventoDeInstalar = null; // o prompt() só vale uma vez
    try {
      await evento.prompt();
      const escolha = await evento.userChoice;
      // Recusou na janela do navegador: conta como "Agora não". Aceitou: o "appinstalled" também some com a faixa.
      if (escolha && escolha.outcome === 'dismissed') gravarDispensado(window.localStorage);
    } catch {
      // se o navegador recusar abrir a janela, só tiramos a faixa
    }
    remover();
  }

  function botao(texto, rotulo, classe, aoTocar) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'botao-convite ' + classe;
    b.textContent = texto;
    b.setAttribute('aria-label', rotulo);
    b.addEventListener('click', aoTocar);
    return b;
  }

  // Monta (ou tira) a faixa conforme a decisão atual.
  function atualizar() {
    const decisao = decidirConvite({
      jaInstalado: estaInstalado(),
      ehIphone: ehIphoneSafari(navigator.userAgent, navigator.maxTouchPoints),
      temEventoDeInstalar: eventoDeInstalar !== null,
      dispensado: lerDispensado(window.localStorage),
    });
    if (decisao === 'nenhum') { remover(); return; }
    if (faixa) { faixa.hidden = campoEmFoco; atualizarAltura(); return; } // já está na tela

    faixa = document.createElement('section');
    faixa.className = 'convite-instalar';
    faixa.setAttribute('role', 'region');          // sem role=alert: aparece em silêncio
    faixa.setAttribute('aria-label', 'Instalar o app');
    const texto = document.createElement('p');
    texto.className = 'convite-texto';
    texto.textContent = decisao === 'instalar' ? TEXTO_ANDROID : TEXTO_IPHONE;
    const botoes = document.createElement('div');
    botoes.className = 'convite-botoes' + (decisao === 'dica-iphone' ? ' so-um' : '');
    if (decisao === 'instalar') botoes.append(botao('Instalar', 'Instalar o app', 'botao-convite-principal', instalar));
    botoes.append(botao('Agora não', 'Agora não mostrar este convite', 'botao-convite-secundario', dispensar));
    faixa.append(texto, botoes);
    faixa.hidden = campoEmFoco;
    antesDe.before(faixa);
    atualizarAltura();
  }

  // O Chrome avisa que dá para instalar: guardamos o evento e seguramos o aviso padrão dele.
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    eventoDeInstalar = e;
    atualizar();
  });
  // Instalou (por aqui ou pelo menu do navegador): some na hora, sem recarregar.
  window.addEventListener('appinstalled', () => { eventoDeInstalar = null; remover(); });

  // Com o teclado aberto (campo de texto em foco) a faixa fica escondida e volta ao sair.
  const ehCampo = (el) => el instanceof HTMLElement && el.matches('input, textarea, select');
  document.addEventListener('focusin', (e) => {
    if (!ehCampo(e.target)) return;
    campoEmFoco = true;
    if (faixa) { faixa.hidden = true; atualizarAltura(); }
  });
  document.addEventListener('focusout', (e) => {
    if (!ehCampo(e.target)) return;
    campoEmFoco = false;
    if (faixa) { faixa.hidden = false; atualizarAltura(); }
  });
  // A altura muda se o texto quebrar em outro número de linhas (girar o celular, por exemplo).
  window.addEventListener('resize', atualizarAltura);

  atualizar(); // caso do iPhone: não há evento, a dica aparece já na abertura
}
