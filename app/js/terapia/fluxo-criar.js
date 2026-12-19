// Passos de "Criar o PIN da terapia" (E2-F2-H1) como uma máquina simples, SEM tela.
// A tela (telas/terapia.js) só desenha o passo atual e chama estas funções.
//
// Ordem segura (D46):
//   explicacao -> pin -> confirmar -> codigo -> conferir -> criando -> pronto
//   (se a gravação falhar: criando -> falha -> tentar de novo)
//
// Regra de ouro: o PIN e o código ficam SÓ aqui, em variáveis desta função, até ela
// digitar o código de volta corretamente. SÓ ENTÃO o cofre é criado (uma única chamada
// de criarCofre). Cancelar, voltar ou recarregar nunca grava nada. Cada tentativa gera
// um código NOVO; o antigo nunca volta.
//
// Nada aqui usa console, localStorage, sessionStorage, URL ou variável global.
import { validarPin, TAMANHO_PIN } from './pin-regras.js';
import { gerarCodigo as gerarCodigoPadrao, normalizarCodigo } from './recuperacao.js';

export const MENSAGENS = {
  'codigo-errado': 'Esse código não confere. Confira o papel e tente de novo.',
  falha: 'Não foi possível proteger agora. Nada foi gravado. Tente de novo.',
};

// "criarCofre" vem de fora (do cofre.js) para o teste poder trocar por um de mentira.
export function criarFluxo({ criarCofre, gerarCodigo = gerarCodigoPadrao, trancar = () => {} }) {
  let passo = 'inicio'; // 'inicio' = fluxo parado (a aba mostra o convite)
  let pin = null;       // só na memória
  let codigo = null;    // só na memória (24 letras, sem hífens)

  // Joga fora tudo o que é secreto. (Texto em JavaScript não dá para "apagar",
  // mas sem referência ele fica inalcançável e some com a coleta de lixo.)
  function zerar() {
    pin = null;
    codigo = null;
  }

  // Cria o cofre com o que está na memória. Usado na 1ª tentativa e em "Tentar de novo".
  async function gravar() {
    passo = 'criando';
    const pinDaVez = pin;
    const codigoDaVez = codigo;
    try {
      await criarCofre({ pin: pinDaVez, tipo: 'pin6', codigo: codigoDaVez });
    } catch (erro) {
      // Já existe um cofre (outra aba criou antes): desiste, descarta PIN e código e
      // volta ao início. A tela mostra "Terapia protegida"; não há "Tentar de novo".
      if (erro && erro.name === 'ErroCofre' && erro.codigo === 'cofre-ja-existe') {
        zerar();
        passo = 'inicio';
        return { ok: false, motivo: 'ja-existe' };
      }
      // 'cofre-resto' (sobrou resto de uma terapia apagada) cai aqui de propósito: é falha, e a tela
      // redesenha mostrando o caminho de apagar (estadoDoCofre vira 'quebrado').
      // Mensagem fixa: o erro original nunca é repassado nem registrado.
      if (passo === 'criando') passo = 'falha';
      return { ok: false, motivo: 'falha' };
    }
    // Deu certo: o cofre não precisa ficar aberto agora (não há o que ler ainda).
    trancar();
    zerar();
    if (passo === 'criando') passo = 'pronto'; // se ela cancelou no meio, a tela já foi embora
    return { ok: true };
  }

  return {
    obterPasso: () => passo,
    // O fluxo está em andamento (a aba não deve ser redesenhada por cima)?
    estaAtivo: () => passo !== 'inicio' && passo !== 'pronto',
    // O código só pode ser lido enquanto a tela do código está aberta.
    obterCodigo: () => (passo === 'codigo' ? codigo : null),

    iniciar() {
      zerar();
      passo = 'explicacao';
    },
    continuar() {
      if (passo === 'explicacao') passo = 'pin';
    },
    // "Voltar" dos passos simples. Nos passos do código existe recomecar() e cancelar().
    voltar() {
      if (passo === 'pin') passo = 'explicacao';
      else if (passo === 'confirmar') { pin = null; passo = 'pin'; }
      else if (passo === 'explicacao') passo = 'inicio';
    },

    // PIN digitado na 1ª vez.
    enviarPin(texto) {
      if (passo !== 'pin') return { ok: false, motivo: 'passo-errado' };
      const r = validarPin(texto);
      if (!r.ok) return r;
      pin = texto;
      passo = 'confirmar';
      return { ok: true };
    },
    // PIN digitado de novo. Só depois de ele bater é que o código é gerado.
    enviarConfirmacao(texto) {
      if (passo !== 'confirmar') return { ok: false, motivo: 'passo-errado' };
      if (typeof texto !== 'string' || texto.length !== TAMANHO_PIN || texto !== pin) {
        return { ok: false, motivo: 'diferentes' };
      }
      codigo = gerarCodigo();
      passo = 'codigo';
      return { ok: true };
    },

    // "Anotei, continuar": o código sai da tela e ela vai digitá-lo de volta.
    anotei() {
      if (passo === 'codigo') passo = 'conferir';
    },
    // "Voltar e recomeçar": o código antigo deixa de valer e nasce um novo.
    recomecar() {
      if (passo !== 'codigo' && passo !== 'conferir') return;
      codigo = gerarCodigo();
      passo = 'codigo';
    },

    // Ela digitou o código de volta. Se confere, cria o cofre.
    async conferirCodigo(texto) {
      if (passo !== 'conferir') return { ok: false, motivo: 'passo-errado' };
      if (normalizarCodigo(texto) !== codigo) return { ok: false, motivo: 'codigo-errado' };
      return gravar();
    },
    // Depois de uma falha: repete a criação com o que já está na memória.
    async tentarDeNovo() {
      if (passo !== 'falha') return { ok: false, motivo: 'passo-errado' };
      return gravar();
    },

    // Cancelar em qualquer passo: nada foi gravado e tudo é descartado.
    cancelar() {
      zerar();
      passo = 'inicio';
    },
  };
}
