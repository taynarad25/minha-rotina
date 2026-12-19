// "Esqueci o PIN": entrar com o código de recuperação e criar um PIN novo (E2-F2-H3), SEM tela.
// A tela (telas/terapia-esqueci.js) só desenha o passo atual e chama estas funções.
//
// Passos:  codigo -> verificando -> pin -> confirmar -> salvando -> (terapia aberta)
//                                                                -> falha  (PIN antigo continua valendo)
//          'codigo' também é o passo de repouso (nada guardado na memória).
//
// Regras de segurança (docs/backlog.md "Critérios de aceite: E2-F2-H3", docs/terapia-seguranca.md):
//  - o freio é o MESMO do PIN (mesma chave, mesmas esperas): o código NÃO é um atalho em volta dele.
//    Só o erro 'segredo-errado' do cofre conta. Código vazio, curto ou fora do alfabeto nem vai ao
//    cofre e não conta. Qualquer outro erro do cofre (TypeError, cofre quebrado...) vira uma
//    mensagem fixa diferente e também não conta;
//  - durante a espera o cofre NÃO é chamado (o freio vem antes de tudo), nem com o código certo;
//  - o passo 1 confere o código com abrirComCodigo e TRANCA na hora: entre os passos nunca existe
//    cofre aberto sem PIN novo. O código fica só na memória deste fluxo;
//  - o passo 3 usa redefinirPinComCodigo (o cofre só abre DEPOIS de gravar a fechadura nova).
//    Decisão D59: ficam duas derivações do código (conferir e gravar), cerca de 1 a 2 s
//    no total, porque uma função única exigiria manter a chave aberta entre os passos;
//  - se falhar no meio, o PIN antigo continua valendo e nada é apagado (o cofre só grava um envelope
//    que abre);
//  - o código, o PIN novo e a confirmação NUNCA vão a storage, URL, título, console ou variável global;
//  - esconder o app descarta tudo (menos se estiver conferindo ou gravando: aí termina e tranca).
//
// O cofre e o freio vêm de fora (injetados) para o teste usar o de verdade ou um de mentira.
import { normalizarCodigo, codigoValido } from './recuperacao.js';
import { validarPin as validarPinPadrao, TAMANHO_PIN } from './pin-regras.js';

// ---------- Textos fixos (todos aqui, num lugar só; sem culpa e sem susto) ----------
export const TEXTOS_ESQUECI = {
  titulo: 'Esqueci o PIN',
  acolhimento: 'Tudo bem, isso acontece. Digite o código de recuperação que você anotou no papel.',
  rotuloCodigo: 'Código de recuperação',
  ajudaCodigo:
    'O código tem 24 caracteres (letras e números). Pode digitar com ou sem espaços e hífens, em maiúsculas ou minúsculas. As letras ficam escondidas enquanto você digita.',
  avisoPapel: 'Quem tem o código abre sua terapia sem o PIN. Guarde o papel em lugar seguro.',
  continuar: 'Continuar',
  voltar: 'Voltar',
  // Mensagem ÚNICA do código: errado, vazio, curto, longo ou com letra fora do alfabeto.
  incorreto: 'Esse código não confere. Confira o papel e tente de novo.',
  // Qualquer outro erro do cofre (não conta no freio).
  inesperado: 'Não foi possível conferir agora. Tente de novo.',
  ofertaApagar:
    'Se você perdeu o código também, dá para apagar a terapia deste aparelho e começar de novo. Isso não pode ser desfeito.',
  tituloPinNovo: 'Escolha um PIN novo',
  codigoConferido: 'Código conferido. Agora escolha um PIN novo.',
  apoioPinNovo: 'Use 6 números que você lembre, mas que outra pessoa não adivinhe.',
  rotuloPinNovo: 'PIN novo de 6 números',
  tituloConfirmar: 'Digite o PIN novo de novo',
  apoioConfirmar: 'Só para ter certeza.',
  rotuloConfirmar: 'Repita o PIN novo',
  criarPin: 'Criar PIN novo',
  falha: 'Não foi possível criar o PIN novo. Seu PIN antigo continua valendo e nada foi apagado.',
  tentarDeNovo: 'Tentar de novo',
  // Faixa na terapia aberta e na tela do PIN (quando ela escondeu o app no meio).
  sucesso: 'PIN novo criado. Sua terapia está aberta.',
  sucessoApoio:
    'Seu código de recuperação continua o mesmo. Guarde o papel em lugar seguro: quem tem o código abre sua terapia.',
  sucessoEscondeu: 'PIN novo criado. Entre com ele.',
  aguarde: 'Aguarde...',
  abrindo: 'Abrindo...',
};

// Quanto tempo parada nos passos do PIN novo antes de descartar tudo (decisão do `seguranca`).
export const TEMPO_PARADA_ESQUECI_MS = 2 * 60 * 1000;

// Tamanho máximo digitado no campo do código (folga para os hífens e espaços).
export const MAXIMO_DIGITADO_CODIGO = 40;

// Só o erro "segredo errado" do cofre é código errado de verdade.
function ehSegredoErrado(erro) {
  return !!erro && erro.name === 'ErroCofre' && erro.codigo === 'segredo-errado';
}

// "cofre" precisa ter: abrirComCodigo, redefinirPinComCodigo, trancar.
// "freio" (freio.js): podeTentar, aoErrar. Obrigatório (é o freio compartilhado com o PIN).
// "validarPin": a regra de PIN da criação (pin-regras.js), para não duplicar nada.
// "aoGravar({ escondeu })": avisa quem abre a terapia (entrada.aposRedefinir) DEPOIS de gravar.
export function criarFluxoEsqueci({
  cofre, freio, validarPin = validarPinPadrao, aoGravar = () => {},
  // Parada demais: avisa a tela para voltar à tela do PIN (tudo já foi descartado). Só o teste muda o relógio.
  aoExpirar = () => {}, relogio = {},
}) {
  // "unref" (só existe no Node, nos testes) evita que um cronômetro esquecido segure o processo.
  const agendar = relogio.agendar || ((f, ms) => { const id = setTimeout(f, ms); if (id && id.unref) id.unref(); return id; });
  const cancelar = relogio.cancelar || ((id) => clearTimeout(id));
  let cronometro = null; // o cronômetro da parada (só existe nos passos 'pin', 'confirmar' e 'falha')

  let passo = 'codigo';
  let codigo = '';           // o código já conferido (normalizado); só na memória
  let pinNovo = '';          // o PIN novo escolhido; só na memória
  let escondeuNoMeio = false; // o app foi escondido enquanto conferia ou gravava

  // Decisão do `seguranca` (PR 66): o código já conferido fica na memória enquanto ela escolhe o PIN
  // novo. Para não ficar para sempre, depois de 2 minutos SEM toque nem tecla nos passos 'pin',
  // 'confirmar' e 'falha', tudo é descartado e a tela volta ao PIN (ideia do bloqueio-tempo.js).
  function esperaParada() { return passo === 'pin' || passo === 'confirmar' || passo === 'falha'; }
  function pararCronometro() {
    if (cronometro !== null) { cancelar(cronometro); cronometro = null; }
  }
  // (Re)começa a contar se o passo pede; senão não deixa nenhum cronômetro vivo.
  function ajustarCronometro() {
    pararCronometro();
    if (esperaParada()) cronometro = agendar(vencer, TEMPO_PARADA_ESQUECI_MS);
  }
  function vencer() {
    cronometro = null;
    // Conferindo ou gravando: não dispara; o fluxo termina e descarta, como ao esconder o app.
    if (ocupado()) { escondeuNoMeio = true; return; }
    if (!esperaParada()) return;
    zerar();
    aoExpirar();
  }
  // Muda de passo e acerta o cronômetro (a cada mudança a contagem recomeça).
  function irPara(novo) {
    passo = novo;
    ajustarCronometro();
  }

  // Esquece tudo o que é segredo e volta ao repouso.
  function zerar() {
    codigo = '';
    pinNovo = '';
    escondeuNoMeio = false;
    irPara('codigo');
  }

  const ocupado = () => passo === 'verificando' || passo === 'salvando';

  // O freio vem antes de tudo. Devolve null se pode seguir, ou o motivo 'espera'.
  function barradoPeloFreio() {
    const vez = freio.podeTentar();
    return vez.ok ? null : { ok: false, motivo: 'espera', segundos: vez.segundos };
  }

  // Passo 3 (e "Tentar de novo"): grava o PIN novo. O cofre só abre depois de gravar.
  async function gravar() {
    // Outra aba pode ter posto a espera no meio do caminho: descarta tudo.
    const barrado = barradoPeloFreio();
    if (barrado) { zerar(); return barrado; }
    irPara('salvando');
    try {
      await cofre.redefinirPinComCodigo(codigo, pinNovo, 'pin6');
    } catch (erro) {
      try { cofre.trancar(); } catch { /* nada a fazer */ }
      // O código deixou de conferir (outra aba o trocou): vale a mensagem do código errado e conta.
      if (ehSegredoErrado(erro)) {
        freio.aoErrar();
        zerar();
        return { ok: false, motivo: 'incorreto' };
      }
      // Qualquer outra falha: nada ficou pela metade. O erro original nunca sai daqui.
      if (escondeuNoMeio) { zerar(); return { ok: false, motivo: 'escondido' }; }
      irPara('falha');
      return { ok: false, motivo: 'falha' };
    }
    // Gravou: o PIN novo vale e o cofre está aberto. Os segredos saem da memória do fluxo.
    const escondeu = escondeuNoMeio;
    zerar();
    // O PIN novo JÁ foi gravado. Se avisar a entrada lançar erro, não dizemos "falha" (mentiria):
    // trancamos e pedimos para entrar com o PIN novo, como se ela tivesse escondido o app.
    try {
      const retorno = aoGravar({ escondeu });
      // Se a entrada disser { ok: false } (não conseguiu abrir), o PIN novo gravou do mesmo jeito:
      // tranca e pede o PIN novo. Só ok === false conta (undefined é normal).
      if (retorno && retorno.ok === false) {
        try { cofre.trancar(); } catch { /* nada a fazer */ }
        return { ok: true, escondeu: true };
      }
    } catch {
      try { cofre.trancar(); } catch { /* nada a fazer */ }
      return { ok: true, escondeu: true };
    }
    return { ok: true, escondeu };
  }

  return {
    obterPasso: () => passo,
    // Toque ou tecla na tela: reinicia a contagem da parada (só conta nos 3 passos).
    tocou() { if (esperaParada()) ajustarCronometro(); },
    estaOcupado: ocupado,
    // Passo 1: confere o código com o cofre e TRANCA em seguida.
    // Devolve { ok: true } ou { ok: false, motivo }:
    //   'ocupado' | 'passo'  (nada foi feito)
    //   'espera'             (o freio mandou esperar; vem "segundos"; o cofre nem foi chamado)
    //   'incorreto'          (código errado, vazio, curto, longo ou fora do alfabeto)
    //   'inesperado'         (outro erro do cofre; não conta no freio)
    //   'escondido'          (o app foi escondido no meio: tudo descartado)
    async conferirCodigo(texto) {
      if (ocupado()) return { ok: false, motivo: 'ocupado' };
      if (passo !== 'codigo') return { ok: false, motivo: 'passo' };
      const barrado = barradoPeloFreio();
      if (barrado) return barrado;
      const normalizado = typeof texto === 'string' ? normalizarCodigo(texto) : '';
      // Forma errada: nem vai ao cofre e não conta no freio (nada foi testado).
      if (!codigoValido(normalizado)) return { ok: false, motivo: 'incorreto' };

      irPara('verificando');
      try {
        await cofre.abrirComCodigo(normalizado);
        cofre.trancar(); // cofre sempre fechado entre os passos
      } catch (erro) {
        try { cofre.trancar(); } catch { /* nada a fazer */ }
        const escondeu = escondeuNoMeio;
        escondeuNoMeio = false;
        irPara('codigo');
        if (ehSegredoErrado(erro)) {
          freio.aoErrar();
          return { ok: false, motivo: escondeu ? 'escondido' : 'incorreto' };
        }
        return { ok: false, motivo: escondeu ? 'escondido' : 'inesperado' };
      }
      if (escondeuNoMeio) { zerar(); return { ok: false, motivo: 'escondido' }; }
      codigo = normalizado;
      irPara('pin');
      return { ok: true };
    },

    // Passo 2: PIN novo. Mesma regra da criação (pin-regras.js). Devolve { ok } ou { ok:false, motivo }
    // com motivo 'tamanho' | 'nao-numerico' | 'obvio' | 'passo'.
    enviarPin(texto) {
      if (passo !== 'pin') return { ok: false, motivo: 'passo' };
      const r = validarPin(typeof texto === 'string' ? texto : '');
      if (!r.ok) return { ok: false, motivo: r.motivo };
      pinNovo = texto;
      irPara('confirmar');
      return { ok: true };
    },

    // Passo 3: repetir o PIN novo e gravar. Devolve { ok: true, escondeu } ou { ok: false, motivo }:
    //   'diferentes' (fica no mesmo passo) | 'espera' | 'incorreto' (o código deixou de conferir)
    //   | 'falha' (PIN antigo continua valendo) | 'escondido' | 'ocupado' | 'passo'
    async enviarConfirmacao(texto) {
      if (ocupado()) return { ok: false, motivo: 'ocupado' };
      if (passo !== 'confirmar') return { ok: false, motivo: 'passo' };
      if (typeof texto !== 'string' || texto.length !== TAMANHO_PIN || texto !== pinNovo) {
        return { ok: false, motivo: 'diferentes' };
      }
      return gravar();
    },

    // Depois de uma falha: repete a gravação com o que ainda está na memória.
    async tentarDeNovo() {
      if (ocupado()) return { ok: false, motivo: 'ocupado' };
      if (passo !== 'falha') return { ok: false, motivo: 'passo' };
      return gravar();
    },

    // Voltar (botão, Esc, gesto) recua UM passo. Devolve o passo novo, 'origem' (saiu para a tela do
    // PIN) ou null (não dá agora: está conferindo ou gravando).
    voltar() {
      if (ocupado()) return null;
      if (passo === 'confirmar') { pinNovo = ''; irPara('pin'); return 'pin'; }
      if (passo === 'pin') { zerar(); return 'codigo'; } // o código sai da memória
      zerar(); // 'codigo' e 'falha': volta à tela do PIN, descartando tudo
      return 'origem';
    },

    // Esconder o app, trocar de aba ou a página sair. Devolve 'ocupado' (conferindo ou gravando:
    // termina e depois tranca/descarta) ou 'descartou' (tudo saiu da memória).
    aoEsconder() {
      if (ocupado()) { escondeuNoMeio = true; return 'ocupado'; }
      zerar();
      return 'descartou';
    },

  };
}
