// "Trocar o PIN" com a terapia ABERTA (E2-F2-H4), SEM tela.
// A tela (telas/terapia-trocar-pin.js) só desenha o passo atual e chama estas funções.
//
// Passos:  atual -> novo -> confirmar -> salvando -> (terapia continua aberta)
//                                                 -> falha        (o PIN antigo continua valendo)
//                                                 -> atual        (PIN atual errado: volta ao começo)
//          'nenhum'      = fluxo parado (a terapia aberta é quem aparece)
//          'indisponivel' = a fechadura não é de 6 números: nada é gravado
//
// Regras de segurança (docs/backlog.md "Critérios de aceite: E2-F2-H4"):
//  - o PIN atual é pedido mesmo com a terapia aberta: quem pega o celular aberto não pode trocar o
//    PIN para trancá-la para fora. O cofre só confere o PIN atual ao gravar (passo 3);
//  - o freio é o MESMO do PIN, do código e da cópia (mesma chave, mesmas esperas). Só o erro
//    'segredo-errado' conta (ehSegredoErrado). Qualquer outro erro vira mensagem fixa e NÃO conta.
//    Trocar com sucesso zera o freio;
//  - durante a espera o cofre NÃO é chamado (o freio é conferido antes de gravar);
//  - se falhar no meio, nada fica pela metade: o cofre só grava um envelope que abre. O PIN antigo
//    continua abrindo, os dados continuam legíveis e o código de recuperação continua o mesmo;
//  - os dados NÃO são recifrados (só a chave é reembrulhada), então o código de recuperação e as
//    cópias já baixadas continuam valendo;
//  - o PIN atual, o novo e a confirmação NUNCA vão a storage, URL, título, console ou variável global.
//    Saem da memória ao terminar (certo, errado, falha ou cancelar) e a cada passo que recua;
//  - depois de gravar, o fluxo CONFERE se o cofre ainda está aberto (cofre.estaAberto): se a aba
//    estava defasada, se trancou no meio ou se ela escondeu o app, o PIN novo valeu mas a terapia
//    NÃO fica aberta por trás (aoGravar recebe { trancou: true }).
//
// O cofre e o freio vêm de fora (injetados) para o teste usar o de verdade ou um de mentira.
import { validarPin as validarPinPadrao, TAMANHO_PIN } from './pin-regras.js';
import { ehSegredoErrado } from './erro-cofre.js';

// ---------- Textos fixos (todos aqui, num lugar só; sem culpa e sem susto) ----------
export const TEXTOS_TROCAR_PIN = {
  botao: 'Trocar o PIN',              // o botão da terapia aberta, o título de todos os passos e o do passo 3
  titulo: 'Trocar o PIN',
  // Passo 1: PIN atual
  acolhimento: 'Para trocar, digite o PIN que você usa hoje.',
  rotuloAtual: 'PIN atual',
  apoioCodigo: 'Seu código de recuperação não muda e continua abrindo a terapia.',
  continuar: 'Continuar',
  voltar: 'Voltar',
  // Mensagem ÚNICA do PIN atual errado (o cofre só confere ao gravar).
  naoConfere: 'Esse PIN não confere. Tente de novo.',
  // Passo 2: PIN novo
  rotuloNovo: 'PIN novo de 6 números',
  apoioNovo: 'Use 6 números que você lembre, mas que outra pessoa não adivinhe.',
  igual: 'Escolha um PIN diferente do atual.',
  // Passo 3: repetir
  apoioConfirmar: 'Só para ter certeza.',
  rotuloConfirmar: 'Repita o PIN novo',
  trocar: 'Trocar o PIN',
  aguarde: 'Aguarde...',
  abrindo: 'Abrindo...',
  // Falha (qualquer erro que não seja PIN atual errado; não conta no freio)
  falha: 'Não foi possível trocar o PIN. Seu PIN atual continua valendo e nada foi apagado.',
  tentarDeNovo: 'Tentar de novo',
  indisponivel: 'Não foi possível trocar o PIN agora.',
  // Sucesso: faixa na terapia aberta e faixa na tela do PIN (se a terapia trancou no meio)
  sucesso: 'PIN trocado. Sua terapia continua aberta.',
  sucessoApoio: 'Seu código de recuperação continua o mesmo.',
  sucessoTrancou: 'PIN trocado. Entre com o PIN novo.',
};

// Pergunta se o cofre está aberto; se a pergunta falhar, vale "fechado" (o lado seguro).
function cofreAberto(cofre) {
  try { return !!cofre.estaAberto(); } catch { return false; }
}

// "cofre" precisa ter: estaAberto, tipoDoPin, trocarPin, trancar.
// "freio" (freio.js): podeTentar, aoErrar, aoAcertar. Obrigatório (é o freio compartilhado).
// "validarPin": a regra de PIN da criação (pin-regras.js), para não duplicar nada.
// "aoGravar({ escondeu, trancou })": avisa quem cuida da terapia aberta (entrada.aposTrocarPin)
// DEPOIS de gravar. "trancou" = o cofre não está mais aberto (ou ela escondeu o app no meio).
export function criarFluxoTrocarPin({ cofre, freio, validarPin = validarPinPadrao, aoGravar = () => {} }) {
  let passo = 'nenhum';
  let pinAtual = '';          // o PIN atual digitado; só na memória
  let pinNovo = '';           // o PIN novo escolhido; só na memória
  let escondeuNoMeio = false; // o app foi escondido enquanto gravava

  const ocupado = () => passo === 'salvando';

  // Esquece tudo o que é segredo e volta ao repouso.
  function zerar() {
    pinAtual = '';
    pinNovo = '';
    escondeuNoMeio = false;
    passo = 'nenhum';
  }

  // O freio vem antes de gravar. Devolve null se pode seguir, ou o motivo 'espera'.
  function barradoPeloFreio() {
    const vez = freio.podeTentar();
    return vez.ok ? null : { ok: false, motivo: 'espera', segundos: vez.segundos };
  }

  // Passo 3 (e "Tentar de novo"): grava o PIN novo.
  async function gravar() {
    // Outra aba pode ter posto a espera no meio do caminho: descarta tudo e volta ao passo 1.
    const barrado = barradoPeloFreio();
    if (barrado) { zerar(); passo = 'atual'; return barrado; }
    // O cofre trancou antes de gravar (outra aba, tempo): nada foi gravado; a terapia não está mais aberta.
    if (!cofreAberto(cofre)) { zerar(); return { ok: false, motivo: 'trancada' }; }
    passo = 'salvando';
    try {
      await cofre.trocarPin(pinAtual, pinNovo, 'pin6');
    } catch (erro) {
      // Só o PIN atual errado conta no freio e leva a uma mensagem própria.
      if (ehSegredoErrado(erro)) {
        freio.aoErrar();
        // Ela escondeu o app no meio: o erro conta, mas tudo é descartado e volta à terapia aberta
        // (não ao passo 1 com recado pendente).
        if (escondeuNoMeio) { zerar(); return { ok: false, motivo: 'escondido' }; }
        zerar();
        passo = 'atual';
        return { ok: false, motivo: 'incorreto' };
      }
      // Qualquer outra falha: nada ficou pela metade. O erro original nunca sai daqui.
      if (escondeuNoMeio) { zerar(); return { ok: false, motivo: 'escondido' }; }
      // O cofre trancou no meio (outra aba, tempo): não faz sentido "tentar de novo" com a terapia fechada.
      if (!cofreAberto(cofre)) { zerar(); return { ok: false, motivo: 'trancada' }; }
      passo = 'falha';
      return { ok: false, motivo: 'falha' };
    }
    // Gravou: o PIN novo vale. Acertar zera o freio. Os segredos saem da memória do fluxo.
    freio.aoAcertar();
    const escondeu = escondeuNoMeio;
    // A tela CONFERE o cofre depois da troca: se trancou no meio (ou ela escondeu o app), o PIN novo
    // valeu, mas nunca mostramos a terapia aberta por trás.
    let trancou = escondeu;
    if (!cofreAberto(cofre)) trancou = true;
    zerar();
    // O PIN novo JÁ foi gravado. Se avisar a terapia lançar erro, não dizemos "falha" (mentiria):
    // trancamos e pedimos para entrar com o PIN novo.
    try {
      const retorno = aoGravar({ escondeu, trancou });
      // A terapia aberta pode decidir trancar por conta própria (ex.: a entrada já estava afastada).
      if (retorno && retorno.trancou) trancou = true;
    } catch {
      try { cofre.trancar(); } catch { /* nada a fazer */ }
      return { ok: true, trancou: true };
    }
    return { ok: true, trancou };
  }

  return {
    obterPasso: () => passo,
    estaAtivo: () => passo !== 'nenhum',
    estaOcupado: ocupado,

    // "Trocar o PIN" na terapia aberta. Devolve { ok: true } ou { ok: false, motivo: 'trancada' | 'ocupado' }.
    // Se a fechadura não for de 6 números (ou não der para saber), o passo vira 'indisponivel'.
    iniciar() {
      if (ocupado()) return { ok: false, motivo: 'ocupado' };
      if (!cofreAberto(cofre)) return { ok: false, motivo: 'trancada' };
      zerar();
      let tipo = null;
      try { tipo = cofre.tipoDoPin(); } catch { tipo = null; }
      passo = tipo === 'pin6' ? 'atual' : 'indisponivel';
      return { ok: true };
    },

    // Passo 1: PIN atual. Só confere a forma (o cofre confere o PIN ao gravar).
    // Devolve { ok: true } ou { ok: false, motivo }:
    //   'tamanho' | 'nao-numerico'  (nada foi ao cofre e NÃO conta no freio)
    //   'espera'                    (o freio mandou esperar; vem "segundos")
    //   'passo'
    enviarAtual(texto) {
      if (passo !== 'atual') return { ok: false, motivo: 'passo' };
      const barrado = barradoPeloFreio();
      if (barrado) return barrado;
      const r = validarPin(typeof texto === 'string' ? texto : '');
      // Aqui NÃO recusamos PIN "fácil" (isso é só para o PIN novo); só o formato.
      if (!r.ok && r.motivo !== 'obvio') return { ok: false, motivo: r.motivo };
      pinAtual = texto;
      passo = 'novo';
      return { ok: true };
    },

    // Passo 2: PIN novo. Mesma regra da criação (pin-regras.js). Devolve { ok } ou { ok: false, motivo }
    // com motivo 'tamanho' | 'nao-numerico' | 'igual' | 'obvio' | 'passo'. Nada é gravado.
    enviarNovo(texto) {
      if (passo !== 'novo') return { ok: false, motivo: 'passo' };
      const r = validarPin(typeof texto === 'string' ? texto : '');
      if (!r.ok && r.motivo !== 'obvio') return { ok: false, motivo: r.motivo };
      if (texto === pinAtual) return { ok: false, motivo: 'igual' };
      if (!r.ok) return { ok: false, motivo: r.motivo }; // 'obvio'
      pinNovo = texto;
      passo = 'confirmar';
      return { ok: true };
    },

    // Passo 3: repetir o PIN novo e gravar. Devolve { ok: true, trancou } ou { ok: false, motivo }:
    //   'diferentes' (fica no mesmo passo) | 'espera' | 'incorreto' (PIN atual errado; volta ao passo 1)
    //   | 'falha' (o PIN antigo continua valendo) | 'trancada' | 'escondido' | 'ocupado' | 'passo'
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

    // Voltar (botão, Esc, gesto) recua UM passo e descarta o que ficou para trás. Devolve o passo novo,
    // 'origem' (voltou à terapia aberta, tudo descartado) ou null (não dá agora: está gravando).
    voltar() {
      if (ocupado()) return null;
      if (passo === 'confirmar') { pinNovo = ''; passo = 'novo'; return 'novo'; }
      if (passo === 'novo') { pinAtual = ''; pinNovo = ''; passo = 'atual'; return 'atual'; }
      zerar(); // 'atual', 'falha' e 'indisponivel': volta à terapia aberta, descartando tudo
      return 'origem';
    },

    // Esconder o app, trocar de aba, o tempo trancar ou a página sair. Devolve 'ocupado' (gravando:
    // termina, o PIN novo vale e a terapia tranca) ou 'descartou' (tudo saiu da memória).
    aoEsconder() {
      if (ocupado()) { escondeuNoMeio = true; return 'ocupado'; }
      zerar();
      return 'descartou';
    },
  };
}
