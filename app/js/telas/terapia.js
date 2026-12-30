// Tela "Terapia" (E2-F2-H1 e H2): convite, explicação, criar o PIN, anotar o código de
// recuperação, entrar com o PIN e trancar. O "cérebro" dos passos mora em
// terapia/fluxo-criar.js e terapia/fluxo-entrar.js (sem tela, testados no Node); aqui só
// escolhemos e desenhamos o passo atual (a tela de entrar fica em terapia-entrar.js).
//
// Regras de segurança desta tela (docs/terapia-seguranca.md):
//  - PIN e código ficam só na memória do fluxo; nada vai para localStorage, URL, title ou console;
//  - todo texto entra com textContent (innerHTML só em criarIcone, com desenhos fixos);
//  - o código nunca é campo de formulário, não tem botão de copiar e não é selecionável;
//  - sair da aba, esconder o app ou recarregar descarta tudo (o código seguinte é novo);
//  - esconder o app ou sair da aba tira o conteúdo da tela NA HORA; a chave só é descartada pela
//    regra de tempo (1 min fora ou 10 min parada, D43/D55) ou quando a página sai/recarrega;
//  - a espera por erros seguidos (freio) fica guardada no aparelho (só dois números, freio.js).
import { criarFluxo, MENSAGENS } from '../terapia/fluxo-criar.js';
import { criarEntrada } from '../terapia/fluxo-entrar.js';
import { criarFluxoEsqueci } from '../terapia/fluxo-esqueci.js';
import { criarFluxoApagar, TEXTOS_APAGAR } from '../terapia/fluxo-apagar.js';
import { criarFluxoCopia, TEXTOS_RESTAURAR } from '../terapia/fluxo-copia.js';
import { criarFluxoTrocarPin } from '../terapia/fluxo-trocar-pin.js';
import { criarFluxoHumor } from '../terapia/fluxo-humor.js';
import { hoje } from '../dados/datas.js';
import { criarGuardaVoltar } from '../terapia/guarda-voltar.js';
import { criarFreioDoAparelho } from '../terapia/freio.js';
import * as cofre from '../terapia/cofre.js';
import { MENSAGENS_PIN } from '../terapia/pin-regras.js';
import { criarIcone } from './icone.js';
import { criarFolha, criarBotaoFolha } from './componentes-folha.js';
import { criarTelasEntrar } from './terapia-entrar.js';
import { criarTelasApagar } from './terapia-apagar.js';
import { criarTelasEsqueci } from './terapia-esqueci.js';
import { criarTelasCopia } from './terapia-copia.js';
import { criarTelasTrocarPin } from './terapia-trocar-pin.js';
import {
  el, botao, criarTitulo, criarTituloComIcone, criarVoltar, criarRegiaoAviso, criarCampoPin,
  ICONE_AVISO, ICONE_CHECK, MS_ABRINDO,
  TITULO_AVISO_NAVEGADOR, TEXTO_AVISO_NAVEGADOR_LONGO, criarAvisoNavegador,
} from './terapia-ui.js';

// Desenhos fixos só da explicação (traço simples, como os outros ícones do app).
const ICONES_BLOCOS = {
  pin: '<circle cx="8" cy="12" r="3"/><path d="M11 12h9M17 12v3M20 12v2"/>',
  protege: '<path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z"/>',
  codigo: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  perda: '<path d="M12 3L2 20h20z"/><path d="M12 10v4.5M12 17v.5"/>',
};

export function criarTela({ irParaDia } = {}) {
  const secao = document.createElement('section');
  secao.className = 'tela-terapia';

  // Os passos moram aqui; a tela só liga o cofre de verdade.
  // Depois de criar o cofre, o freio também esquece o que tinha na memória (A1: nada de terapia anterior).
  const fluxo = criarFluxo({
    criarCofre: async (...a) => {
      await cofre.criarCofre(...a);
      freio.zerar();
      entrada.limparRecado(); // cofre novo do zero: nenhum recado antigo (ex.: 'trancada-outra-aba') sobra
    },
    trancar: cofre.trancar,
  });
  // Apagar e recomeçar (E2-F3-H3): as regras moram em fluxo-apagar.js. Depois de apagar, a entrada
  // volta ao repouso (sem "esqueci", sem recado, sem cronômetro) e o freio esquece a espera.
  const freio = criarFreioDoAparelho();
  // 'entrada' é declarada mais abaixo, mas a chamada é tardia (só depois de apagar).
  const apagar = criarFluxoApagar({ cofre, freio, aoApagado: () => entrada.aposApagar() });
  // Humor do dia (E2-F4-H1): guardar, tirar e o que está marcado e ainda não guardado (só em memória).
  // Se o cofre mudar ou trancar no meio de guardar/tirar, a terapia tranca por fora (aoCofreMudou).
  const humor = criarFluxoHumor({ cofre, hoje, aoCofreMudou: () => aoCofreMudouPorFora() });
  // Entrar e trancar. Ao trancar, o humor marcado e não guardado é gravado ANTES de a chave sumir
  // (obterPendente/gravarPendente) e o pendente é esquecido junto com a chave (aoDescartar).
  // O freio guarda a espera no aparelho; quando o TEMPO tranca sozinho
  // (ninguém tocou em nada), a tela é redesenhada aqui.
  const entrada = criarEntrada({
    cofre,
    freio,
    obterPendente: humor.obterPendente,
    gravarPendente: humor.gravarPendente,
    aoDescartar: humor.descartar,
    aoTrancarSozinha: () => {
      // Trancou pelo tempo: se a página está visível, leva o foco ao campo do PIN.
      desenhar(document.visibilityState !== 'hidden', true);
    },
  });
  // "Esqueci o PIN" (E2-F2-H3): código de recuperação e PIN novo. Usa o MESMO freio do PIN.
  // Só depois de GRAVAR o PIN novo a entrada abre a terapia (aposRedefinir).
  const esqueci = criarFluxoEsqueci({
    cofre, freio, aoGravar: (o) => entrada.aposRedefinir(o),
    // Parada por 2 min: o fluxo já descartou tudo; volta à tela do PIN (cofre segue trancado).
    aoExpirar: () => {
      if (entrada.obterEstado() !== 'esqueci') return;
      entrada.voltarDoEsqueci();
      desenhar(document.visibilityState !== 'hidden', true);
    },
  });
  // "Restaurar uma cópia da terapia" (E2-F3-H2, parte 2): arquivo, código, PIN novo. Usa o MESMO freio.
  // Só depois de GRAVAR a cópia a entrada abre a terapia (aposRestaurar). Depois de 2 min parada (do
  // código em diante) o fluxo já descartou tudo; a tela volta à origem (PIN, convite, quebrada, apagar).
  const copia = criarFluxoCopia({
    cofre, freio, aoGravar: (o) => entrada.aposRestaurar(o),
    aoExpirar: () => desenhar(document.visibilityState !== 'hidden', true),
  });
  // "Trocar o PIN" (E2-F2-H4): com a terapia aberta, PIN atual, PIN novo e repetir. Usa o MESMO freio.
  // Só depois de GRAVAR a entrada decide: terapia aberta com faixa, ou tela do PIN se trancou no meio.
  const trocar = criarFluxoTrocarPin({ cofre, freio, aoGravar: (o) => entrada.aposTrocarPin(o) });
  let folhaAberta = null; // a pergunta ("Sair sem proteger?") que está na tela, se houver
  const telasEntrar = criarTelasEntrar({
    secao, entrada, apagar, copia, trocar, irParaDia, humor,
    // A pergunta do humor também responde ao Voltar do Android (liga a guarda enquanto está aberta).
    aoAbrirFolha: (f) => { folhaAberta = f; usarGuarda(true); },
    // (se a próxima tela é "cheia", ela mesma usa a guarda: não desligar)
    aoFecharFolha: () => { folhaAberta = null; if (!secao.classList.contains('tela-cheia')) usarGuarda(false); },
    redesenhar: (focar) => desenhar(focar),
  });
  const telasEsqueci = criarTelasEsqueci({
    secao, entrada, esqueci, apagar, criarEspera: telasEntrar.criarEspera,
    redesenhar: (focar) => desenhar(focar),
  });
  const telasApagar = criarTelasApagar({ secao, apagar, copia, redesenhar: (focar) => desenhar(focar) });
  const telasCopia = criarTelasCopia({
    secao, entrada, copia, criarEspera: telasEntrar.criarEspera,
    redesenhar: (focar) => desenhar(focar),
  });
  const telasTrocar = criarTelasTrocarPin({
    secao, entrada, trocar, criarEspera: telasEntrar.criarEspera,
    focarBotaoTrocar: () => telasEntrar.focarBotaoTrocar(),
    redesenhar: (focar) => desenhar(focar),
  });
  // Botão Voltar do Android nos passos do código e da conferência (E2-F2-H2): abre a pergunta.
  const guarda = criarGuardaVoltar({ historico: window.history, aoVoltar: aoVoltarDoAndroid });
  window.addEventListener('popstate', () => guarda.aoPopstate());
  let ocupada = false; // true enquanto o cofre está sendo criado (esperando "Aguarde...")

  // ---------- Telas dos passos ----------

  // 1. Convite (sem cofre).
  function desenharConvite() {
    // Acabou de apagar? Uma faixa avisa uma vez só (E2-F3-H3).
    const apagou = apagar.obterPasso() === 'sucesso';
    const faixa = criarRegiaoAviso('aviso-apagado');
    faixa.tabIndex = -1; // recebe o foco para o leitor de tela ler o recado
    const h1 = criarTitulo('Terapia');
    const texto = el('p', 'texto-grande', 'Um lugar só seu para anotar como você está e o que levar para a sessão.');
    const apoio = el('p', 'apoio-terapia', 'Antes de começar, vamos proteger com um PIN.');
    const b = botao('Proteger minha terapia', 'botao-salvar botao-largo');
    b.addEventListener('click', () => { apagar.terminar(); fluxo.iniciar(); desenhar(true); });
    // O aviso de limpar o navegador (E2-F3-H1) fica entre o texto e o botão, nas duas versões.
    // "Tenho uma cópia da terapia" (E2-F3-H2): logo abaixo do botão principal, que segue o único azul.
    const tenhoCopia = botao(TEXTOS_RESTAURAR.portaConvite, 'botao-secundario botao-largo');
    tenhoCopia.addEventListener('click', () => { apagar.terminar(); if (copia.iniciar().ok) desenhar(true); });
    if (!apagou) { secao.append(h1, texto, apoio, criarAvisoNavegador(), b, tenhoCopia); return h1; }
    // O recado entra um instante depois de a região estar na tela, para o leitor anunciar.
    setTimeout(() => {
      if (faixa.isConnected) faixa.mostrar(TEXTOS_APAGAR.sucesso, { icone: ICONE_CHECK, classe: 'aviso-feito' });
    }, 100);
    secao.append(faixa, el('p', 'texto-apoio', TEXTOS_APAGAR.sucessoApoio), h1, texto, apoio, criarAvisoNavegador(), b, tenhoCopia);
    return faixa;
  }

  // Cofre ilegível: nada é apagado nem sobrescrito.
  function desenharQuebrada() {
    const h1 = criarTitulo('Terapia');
    // Sem campo de PIN. A única saída é apagar e recomeçar (botão secundário, largura total).
    const aviso = el('div', 'aviso-pin');
    aviso.append(criarIcone(ICONE_AVISO, 'icone'),
      el('span', '', 'Não foi possível ler os dados da terapia neste aparelho. Nada foi apagado.'));
    const oferta = el('p', 'texto-apoio', TEXTOS_APAGAR.ofertaApagar);
    const apagarBotao = botao('Apagar e recomeçar', 'botao-secundario botao-largo');
    apagarBotao.addEventListener('click', () => { apagar.iniciar(); desenhar(true); });
    // Com uma cópia da terapia, restaurar é a saída principal (E2-F3-H2): vem antes de apagar.
    const fraseCopia = el('p', 'texto-apoio', TEXTOS_RESTAURAR.fraseQuebrada);
    const restaurar = botao(TEXTOS_RESTAURAR.portaLink, 'botao-secundario botao-largo');
    restaurar.addEventListener('click', () => { if (copia.iniciar().ok) desenhar(true); });
    secao.append(h1, aviso, fraseCopia, restaurar, oferta, apagarBotao);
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
      ['codigo', 'O código de recuperação', 'Depois do PIN, você vai anotar um código no papel. Ele serve para esquecer o PIN e para abrir uma cópia da terapia em outro aparelho.'],
      ['perda', 'Se perder os dois', 'Sem o PIN, sem o código e sem uma cópia, a terapia não pode ser recuperada. Por isso o papel é importante.'],
      // E2-F3-H1: o texto longo vem da constante única de terapia-ui.js.
      // O ícone 'perda' é o mesmo triângulo de aviso do ICONE_AVISO (mesmo desenho, visual igual).
      ['perda', TITULO_AVISO_NAVEGADOR, TEXTO_AVISO_NAVEGADOR_LONGO],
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
      // Cofre criado em outra aba: PIN e código novos já foram descartados; mostra a tela de
      // entrar com a faixa "Já havia uma terapia protegida...".
      if (r.motivo === 'ja-existe') entrada.avisarJaExiste();
      if (r.ok || r.motivo === 'falha' || r.motivo === 'ja-existe') { desenhar(true); return; }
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
    const h1 = criarTituloComIcone(ICONE_CHECK, 'Terapia protegida');
    const texto = el('p', 'texto-apoio',
      'Sua terapia agora está protegida por PIN e criptografia no aparelho. Entre com o PIN para baixar uma cópia.');
    const ir = botao('Ir para o Dia', 'botao-secundario botao-largo');
    ir.addEventListener('click', () => { if (irParaDia) irParaDia(); });
    // Aviso de limpar o navegador (E2-F3-H1): também aqui, o 1º momento com a terapia protegida.
    // SEM botão de baixar a cópia (D63): depois de criar, o fluxo TRANCA o cofre; a cópia só existe
    // com a terapia aberta pelo PIN (tela "Terapia protegida" de terapia-entrar.js).
    caixa.append(h1, texto, criarAvisoNavegador('aviso-navegador-pronta'), ir);
    secao.append(caixa);
    return h1;
  }

  // ---------- Folhas de pergunta ----------

  // Monta uma folha com título, texto e dois botões. O primeiro recebe o foco.
  function perguntar({ titulo, texto, continuar, sair, focoAoFechar, aoSair }) {
    const f = criarFolha({
      focoAoFechar,
      estaOcupada: () => false,
      aoFechar: (resultado) => { folhaAberta = null; if (resultado === 'sair') aoSair(); },
    });
    folhaAberta = f;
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

  // Liga ou desliga a guarda do Voltar do Android (o ÚNICO lugar que a liga). Fica ligada nas telas
  // "cheias" e enquanto a pergunta "Tirar o humor de hoje?" está aberta.
  function usarGuarda(ligada) {
    if (ligada) guarda.ligar(); else guarda.desligar();
  }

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

  // Cofre existente: escolhe a tela pelo estado de "entrar" (PIN, aberta, falha ao salvar, esqueci).
  function desenharCofre() {
    const e = entrada.obterEstado();
    if (e === 'aberta') return telasEntrar.desenharDestrancada();
    if (e === 'falha-gravacao') return telasEntrar.desenharFalhaGravacao();
    if (e === 'esqueci') return telasEsqueci.desenhar();
    // Escondida, em outra aba ou gravando para trancar: NADA da terapia fica na tela.
    if (e === 'afastada' || e === 'trancando') return null;
    return telasEntrar.desenharEntrar(); // trancada ou abrindo
  }

  // Redesenha o passo atual. "focar" leva o foco ao título ou ao primeiro campo.
  function desenhar(focar, soCampo = false) {
    const passo = fluxo.obterPasso();
    // Defesa: com a terapia aberta o apagar nunca fica na tela.
    if (apagar.estaAtivo() && cofre.estaAberto()) apagar.sair();
    if (copia.estaAtivo() && cofre.estaAberto()) copia.cancelar(); // idem para restaurar a cópia
    // "Trocar o PIN" só existe com a terapia aberta. Se o tempo trancou (ou ela saiu), descarta tudo.
    // Gravando: o fluxo termina e a entrada decide (aposTrocarPin tranca e mostra a tela do PIN).
    if (trocar.estaAtivo() && !(entrada.obterEstado() === 'aberta' && cofre.estaAberto())) trocar.aoEsconder();
    const emCopia = copia.estaAtivo(); // fluxo de restaurar uma cópia ativo (vale mais que o apagar por baixo)
    const emApagar = !emCopia && apagar.estaAtivo(); // fluxo de apagar ativo
    // "Esqueci o PIN" também fica sem barra de abas (como o apagar).
    const emEsqueci = !emApagar && entrada.obterEstado() === 'esqueci' && !cofre.estaAberto();
    // "Trocar o PIN" também fica sem barra de abas e usa a MESMA guarda do Voltar do Android (uma só).
    const emTrocar = !emCopia && !emApagar && trocar.estaAtivo() && entrada.obterEstado() === 'aberta' && cofre.estaAberto();
    const cheia = emCopia || emApagar || emEsqueci || emTrocar || ['codigo', 'conferir', 'criando', 'falha'].includes(passo);
    travarFundo(cheia);
    // Nessas telas o Voltar do Android pergunta antes de sair; nas outras a guarda é desligada.
    usarGuarda(cheia);
    telasEntrar.limpar(); // para a contagem da espera, se estava rodando
    secao.replaceChildren(); // o código, se estava na tela, sai do DOM aqui
    let alvo;
    if (emCopia) alvo = telasCopia.desenhar();
    else if (emApagar) alvo = telasApagar.desenhar();
    else if (emTrocar) alvo = telasTrocar.desenhar();
    else if (passo === 'explicacao') alvo = desenharExplicacao();
    else if (passo === 'pin') alvo = desenharPin(false);
    else if (passo === 'confirmar') alvo = desenharPin(true);
    else if (passo === 'codigo') alvo = desenharCodigo();
    else if (passo === 'conferir' || passo === 'criando') alvo = desenharConferir(false);
    else if (passo === 'falha') alvo = desenharConferir(true);
    else if (passo === 'pronto') alvo = desenharPronta();
    else {
      const estado = cofre.estadoDoCofre();
      if (estado === 'nenhum') alvo = desenharConvite();
      else if (estado === 'ok') alvo = desenharCofre();
      else alvo = desenharQuebrada();
    }
    // "soCampo": ao abrir a aba, só leva o foco ao campo do PIN (nunca a um título).
    if (focar && alvo && (!soCampo || alvo.tagName === 'INPUT')) alvo.focus({ preventScroll: true });
    if (cheia) window.scrollTo(0, 0);
  }

  // Voltar do Android (ou gesto): nada de descartar sozinho, sempre pergunta.
  function aoVoltarDoAndroid() {
    // Restaurar a cópia: recua um passo (na confirmação da troca, cancela); durante "Aguarde..." nada.
    if (copia.estaAtivo()) { telasCopia.voltarTeclado(); return; }
    // Apagar: recua um passo, sem apagar. Do passo 1 volta à tela de origem. Durante "Apagando..." nada.
    if (apagar.estaAtivo()) { if (apagar.voltar() !== null) desenhar(true); return; }
    // "Esqueci o PIN": recua um passo (PIN novo volta ao código e o descarta); durante "Aguarde..." nada.
    if (entrada.obterEstado() === 'esqueci') { telasEsqueci.voltarUmPasso(); return; }
    // "Trocar o PIN": recua um passo (PIN novo volta ao atual e o descarta); durante "Aguarde..." nada.
    if (trocar.estaAtivo()) { telasTrocar.voltarUmPasso(); return; }
    // Pergunta já aberta + Voltar de novo = fecha a pergunta e continua no passo.
    if (folhaAberta) { folhaAberta.fechar('cancelou'); return; }
    const passo = fluxo.obterPasso();
    const botaoSecundario = secao.querySelector('.botao-secundario');
    if (passo === 'codigo') perguntarSair(botaoSecundario);
    else if (passo === 'conferir') perguntarRecomecar(botaoSecundario);
    else if (passo === 'falha') sairDoFluxo();
    // 'criando': o cofre está sendo criado; o Voltar não faz nada.
  }

  // Esc = "Voltar" do passo (nos passos do código, abre a pergunta).
  // Ouvimos o documento todo (e não só a seção) porque o foco pode estar no <body>.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || ocupada || secao.hidden) return;
    if (document.body.classList.contains('folha-aberta')) return; // a folha cuida do próprio Esc
    if (copia.estaAtivo()) { telasCopia.voltarTeclado(); return; }
    if (apagar.estaAtivo()) { if (apagar.voltar() !== null) desenhar(true); return; }
    if (entrada.obterEstado() === 'esqueci') { telasEsqueci.voltarUmPasso(); return; }
    if (trocar.estaAtivo()) { telasTrocar.voltarUmPasso(); return; }
    if (!fluxo.estaAtivo()) return;
    const passo = fluxo.obterPasso();
    if (passo === 'explicacao') sairDoFluxo();
    else if (passo === 'pin' || passo === 'confirmar') { fluxo.voltar(); desenhar(true); }
    else if (passo === 'codigo') perguntarSair(secao.querySelector('.botao-secundario'));
    else if (passo === 'conferir') perguntarRecomecar(secao.querySelector('.botao-secundario'));
  });

  function descartarEsqueci() {
    if (entrada.obterEstado() !== 'esqueci') return;
    if (esqueci.aoEsconder() === 'ocupado') return; // termina o que começou (ver terapia-esqueci.js)
    if (!apagar.estaAtivo()) { entrada.voltarDoEsqueci(); desenhar(false); }
  }

  // Esconder o app (trocar de app, bloquear a tela, fechar a aba) descarta o que estava
  // em andamento. Usamos 3 avisos do navegador, porque nem todo aparelho dispara o mesmo.
  function descartarSeAtivo() {
    // Restaurar a cópia: do código em diante, esconder o app descarta arquivo, código e PIN novo e volta
    // à tela de origem. No passo do arquivo nada é descartado (o seletor do celular pode esconder o app).
    // Se estiver conferindo ou gravando, o fluxo termina e depois descarta ou tranca sozinho.
    if (copia.aoEsconder() === 'descartou') desenhar(false);
    // "Esqueci o PIN": esconder o app descarta código, PIN novo e confirmação e volta ao PIN.
    // Se estiver conferindo ou gravando, o fluxo termina e depois descarta ou tranca sozinho.
    descartarEsqueci();
    // "Trocar o PIN": esconder o app descarta PIN atual, novo e confirmação e volta à terapia aberta
    // (que também sai da tela). Se estiver gravando, o fluxo termina, o PIN novo vale e a terapia tranca.
    if (trocar.estaAtivo() && trocar.aoEsconder() === 'descartou') desenhar(false);
    // Se o cofre está sendo criado (ocupada), não cancela: igual ao aoSair.
    if (ocupada) return;
    // Apagar: o que foi digitado some e volta ao passo 1 (nada fica guardado).
    if (apagar.estaAtivo() || apagar.obterPasso() === 'sucesso') { apagar.reiniciar(); desenhar(false); }
    if (fluxo.estaAtivo()) {
      fluxo.cancelar();
      desenhar(false);
    }
  }

  // ---------- Sair e voltar (esconder o app, trocar de aba) ----------
  // "Fora" = o app está escondido OU ela está em outra aba do app. A terapia aberta sai da tela
  // na hora, mas a chave só é descartada pela regra de tempo (1 min fora, D43/D55): voltar
  // antes disso não pede o PIN. Quem confere a hora ao voltar é o fluxo-entrar.js.
  let paginaEscondida = false; // o app está escondido (outro app, tela apagada)
  let abaSaiu = false;         // ela está em outra aba do app
  let estavaFora = false;

  const terapiaAberta = () => ['aberta', 'falha-gravacao', 'abrindo'].includes(entrada.obterEstado());

  // Tira a terapia da tela agora; a gravação termina depois e a tela se ajusta.
  function afastarDaTela() {
    const trabalho = entrada.afastar(); // o estado muda na hora; a gravação termina depois
    desenhar(false);
    trabalho.then(() => desenhar(!estavaFora, true));
  }
  // Olha se passou de "dentro" para "fora" (afasta) ou de "fora" para "dentro" (confere a hora).
  function conferirPresenca() {
    const fora = paginaEscondida || abaSaiu;
    if (fora === estavaFora) return;
    estavaFora = fora;
    if (fora) { if (terapiaAberta()) afastarDaTela(); } else entrada.voltar();
  }

  // Descarta o que estava em andamento e tira a terapia da tela. Usamos 3 avisos do navegador,
  // porque nem todo aparelho dispara o mesmo.
  function aoEsconderApp() {
    paginaEscondida = true;
    descartarSeAtivo();
    conferirPresenca();
    if (!terapiaAberta() && !secao.hidden && !fluxo.estaAtivo()) desenhar(false); // esvazia o campo do PIN
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { aoEsconderApp(); return; }
    // Voltou: confere a hora ANTES de mostrar qualquer coisa (trancou? então vem a tela do PIN).
    paginaEscondida = false;
    conferirPresenca();
    if (!secao.hidden && !fluxo.estaAtivo()) desenhar(true, true);
  });
  // A PÁGINA está saindo (fechar, recarregar, cache de "voltar"): grava e tranca de vez.
  window.addEventListener('pagehide', () => {
    descartarSeAtivo();
    if (terapiaAberta() || entrada.obterEstado() === 'afastada') {
      const trabalho = entrada.aoEsconder();
      desenhar(false);
      trabalho.then(() => desenhar(false));
    } else if (!secao.hidden && !fluxo.estaAtivo()) {
      desenhar(false);
    }
  });
  // Ao voltar do cache de "voltar/avançar", nada do que estava aberto pode reaparecer.
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    descartarSeAtivo();
    entrada.trancarJa();
    paginaEscondida = false;
    estavaFora = abaSaiu;
    desenhar(false);
  });

  // Outra aba mudou o cofre (E2-F2-H7): o cofre já trancou, a entrada vai para a tela do PIN e a
  // tela redesenha sozinha, sem esperar clique. O desenhar() descarta o "trocar o PIN" em andamento
  // (PIN atual, novo e confirmação saem da memória) e nada da terapia fica na tela.
  // O mesmo caminho serve quando o humor percebe que o cofre mudou ao guardar ou tirar (E2-F4-H1).
  // O humor marcado e não guardado vira o aviso "não foi guardado" (R4) dentro da entrada.
  function aoCofreMudouPorFora() {
    trocar.aoEsconder(); // descarta PIN atual, novo e confirmação da troca em andamento (gravando: termina)
    if (entrada.trancarPorFora()) desenhar(document.visibilityState !== 'hidden', true);
  }
  cofre.aoMudarPorFora(aoCofreMudouPorFora);

  // Toque ou tecla em qualquer lugar do app reinicia a contagem dos 10 minutos parada.
  // Só olhamos que algo aconteceu; nada do que foi digitado é lido aqui.
  for (const evento of ['pointerdown', 'keydown', 'touchstart']) {
    document.addEventListener(evento, () => { entrada.tocou(); esqueci.tocou(); copia.tocou(); }, { passive: true, capture: true });
  }

  // Chamado pelo abas.js ao abrir a aba. Não mexe no que está em andamento.
  secao.atualizar = () => {
    abaSaiu = false;
    conferirPresenca(); // voltou de outra aba: confere a hora (pode trancar)
    if (fluxo.estaAtivo()) return;
    desenhar(true, true); // se for a tela do PIN, o foco vai ao campo
  };
  // Chamado pelo abas.js ao sair da aba: descarta PIN e código; a terapia aberta sai da tela
  // e a chave segue a regra do 1 minuto fora.
  secao.aoSair = () => {
    if (ocupada) return; // a gravação já começou (o código já foi conferido)
    fluxo.cancelar();
    trocar.aoEsconder(); // trocar o PIN: descarta PIN atual, novo e confirmação (gravando: termina e tranca)
    copia.sair(); // restaurar a cópia: descarta arquivo, código e PIN novo (conferindo ou gravando: termina e descarta)
    apagar.reiniciar();
    if (entrada.obterEstado() === 'esqueci') {
      // Conferindo ou gravando o PIN novo: o fluxo termina sozinho; senão volta à tela do PIN.
      if (esqueci.aoEsconder() !== 'ocupado') entrada.voltarDoEsqueci();
    }
    abaSaiu = true;
    conferirPresenca();
    if (!terapiaAberta()) desenhar(false);
  };

  desenhar(false);
  return secao;
}
