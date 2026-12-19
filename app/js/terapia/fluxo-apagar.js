// "Apagar a terapia deste aparelho e recomeçar" (E2-F3-H3): as REGRAS do fluxo, sem tela.
// A tela (telas/terapia-apagar.js) só desenha o passo atual e chama estas funções.
//
// Passos:  nenhum -> aviso (passo 1) -> confirmar (passo 2) -> apagando -> sucesso
//                                                            -> falha (volta a tentar)
//
// Regras (docs/design.md "Apagar e recomeçar", docs/terapia-seguranca.md):
//  - nunca pede o PIN (ela pode tê-lo esquecido);
//  - só começa com o cofre TRANCADO (cofre aberto: recusa; a tela nem mostra o caminho);
//  - são dois passos: um aviso e depois digitar a palavra APAGAR;
//  - a palavra digitada NÃO é guardada aqui: ela só passa como argumento de apagar();
//  - nada disto vai para storage: sair, esconder o app ou recarregar volta ao passo 1;
//  - um segundo toque durante "Apagando..." não executa de novo (trava por estado);
//  - falha mostra mensagem FIXA (sem detalhe do erro) e permite "Tentar de novo".
//
// O cofre e o freio vêm de fora (injetados) para o teste usar o de verdade ou um de mentira.

// A palavra a digitar fica AQUI, num lugar só (a tela e os testes leem esta constante).
export const PALAVRA_APAGAR = 'APAGAR';

// Textos fixos do fluxo (design.md). Nenhum carrega dado da terapia.
export const TEXTOS_APAGAR = {
  // Cópia em arquivo (E2-F3-H2, parte 2): a sugestão, o aviso de cópia antiga e o caminho de restaurar.
  fraseCopia: 'Se você tiver uma cópia da terapia, guarde-a antes de apagar.',
  copiaAntiga: 'Uma cópia antiga continua abrindo com o código antigo, mesmo depois de apagar aqui.',
  restaurarCopia: 'Restaurar uma cópia',
  // Frase que oferece o caminho nas telas "Esqueci o PIN" e "cofre quebrado".
  ofertaApagar:
    'Se quiser, dá para apagar a terapia deste aparelho e começar de novo. Isso não pode ser desfeito.',
  tituloAviso: 'Apagar a terapia deste aparelho?',
  tituloConfirmar: `Para confirmar, digite ${PALAVRA_APAGAR}`,
  acolhimento: 'Tudo bem esquecer o PIN. Dá para recomeçar.',
  irreversivel: 'Isso não pode ser desfeito.',
  irreversivelApoio: 'Sem o PIN, sem o código e sem uma cópia, o que for apagado não volta.',
  seraApagado: [
    'A terapia guardada neste aparelho.',
    'O PIN e o código de recuperação que valiam para ela.',
    'A cópia de segurança que o app guarda se algo der errado.',
    'O controle de tentativas de PIN e qualquer outro rastro da terapia neste aparelho.',
  ],
  naoSeraApagado: [
    'A cópia da terapia que você tenha guardado em arquivo. Ela continua só com você e ainda pede o código.',
    'Suas tarefas, áreas e o Dia.',
  ],
  depoisDisso: 'Depois disso a terapia deste aparelho some para sempre.',
  rotuloCampo: `Digite ${PALAVRA_APAGAR}`,
  apoioCampo: 'Pode digitar em minúsculas.',
  botaoDesligado: 'O botão liga quando você digitar a palavra.',
  botaoLigado: 'Pronto. Se quiser mesmo, toque em Apagar agora.',
  apagando: 'Apagando...',
  falha: 'Não foi possível apagar tudo agora. Tente de novo.',
  falhaApoio: 'Nada foi mexido além do que já foi apagado.',
  sucesso: 'Pronto. A terapia deste aparelho foi apagada.',
  sucessoApoio:
    'A nova terapia terá PIN e código de recuperação novos. Os antigos deixam de valer para ela; uma cópia em arquivo antiga continua abrindo com o código antigo.',
};

// Nomes antigos (usados por outras telas e testes): leem do TEXTOS_APAGAR, uma fonte só.
export const FRASE_COPIA = TEXTOS_APAGAR.fraseCopia;
export const TEXTO_OFERTA_APAGAR = TEXTOS_APAGAR.ofertaApagar;

// A palavra confere? Aceita minúsculas e ignora espaços nas pontas. Função pura.
export function palavraConfere(texto) {
  return typeof texto === 'string' && texto.trim().toUpperCase() === PALAVRA_APAGAR;
}

// "cofre" precisa ter: estaAberto, apagarTerapia.
// "freio" precisa ter: zerar (esquece a espera guardada na memória da página).
// "aoApagado": a tela/entrada limpa o que for dela (estado "esqueci", timers) depois do sucesso.
export function criarFluxoApagar({ cofre, freio = null, aoApagado = () => {} }) {
  let passo = 'nenhum'; // 'nenhum' | 'aviso' | 'confirmar' | 'apagando' | 'falha' | 'sucesso'

  const estaAtivo = () => passo === 'aviso' || passo === 'confirmar' || passo === 'apagando' || passo === 'falha';

  // Faz o apagamento de verdade. Passo já trocado para 'apagando' por quem chama (antes de qualquer espera).
  async function executar() {
    let r;
    try {
      r = await cofre.apagarTerapia();
    } catch {
      r = { ok: false, motivo: 'falha' };
    }
    if (!r || r.ok !== true) {
      passo = 'falha';
      return { ok: false, motivo: 'falha' };
    }
    try { if (freio) freio.zerar(); } catch { /* o freio do disco já foi removido pelo cofre */ }
    aoApagado();
    passo = 'sucesso';
    return { ok: true };
  }

  return {
    obterPasso: () => passo,
    estaAtivo,

    // Passo 1. Recusa se o cofre estiver aberto (defesa dupla: a tela também não mostra o caminho).
    iniciar() {
      if (passo !== 'nenhum') return { ok: false, motivo: 'ocupado' };
      if (cofre.estaAberto()) return { ok: false, motivo: 'aberto' };
      passo = 'aviso';
      return { ok: true };
    },

    // Passo 1 -> passo 2. Nada é apagado aqui.
    continuar() {
      if (passo !== 'aviso') return { ok: false, motivo: 'passo' };
      passo = 'confirmar';
      return { ok: true };
    },

    // Voltar (botão, Esc, gesto do Android) recua UM passo, sem apagar.
    // Devolve 'aviso' (foi para o passo 1), 'confirmar' (da falha para o passo 2),
    // 'origem' (saiu do apagar) ou null (não dá para voltar agora: está apagando).
    voltar() {
      if (passo === 'falha') { passo = 'confirmar'; return 'confirmar'; }
      if (passo === 'confirmar') { passo = 'aviso'; return 'aviso'; }
      if (passo === 'aviso') { passo = 'nenhum'; return 'origem'; }
      return null;
    },

    // "Não apagar": sai direto para a tela de origem (menos durante "Apagando...").
    sair() {
      if (!estaAtivo() || passo === 'apagando') return false;
      passo = 'nenhum';
      return true;
    },

    // Sair, esconder o app ou trocar de aba: confirmação nunca fica "meio pronta".
    // Volta ao passo 1 (e a tela é redesenhada sem o que foi digitado). Durante "Apagando..." não mexe.
    reiniciar() {
      if (passo === 'confirmar' || passo === 'falha') passo = 'aviso';
      else if (passo === 'sucesso') passo = 'nenhum'; // o recado de sucesso aparece uma vez só
    },

    // A tela já mostrou o recado de sucesso; o fluxo volta ao repouso.
    terminar() { if (passo === 'sucesso') passo = 'nenhum'; },

    // Passo 2: "Apagar agora". A palavra só passa por aqui; não é guardada.
    // Devolve { ok: true } | { ok: false, motivo: 'passo' | 'palavra' | 'ocupado' | 'falha' }.
    apagar(palavra) {
      if (passo === 'apagando') return Promise.resolve({ ok: false, motivo: 'ocupado' });
      if (passo !== 'confirmar') return Promise.resolve({ ok: false, motivo: 'passo' });
      if (!palavraConfere(palavra)) return Promise.resolve({ ok: false, motivo: 'palavra' });
      passo = 'apagando'; // trocado ANTES de qualquer espera: o 2º clique já cai em 'ocupado'
      return executar();
    },

    // Depois de uma falha: repete o apagamento (a palavra já foi conferida antes).
    tentarDeNovo() {
      if (passo === 'apagando') return Promise.resolve({ ok: false, motivo: 'ocupado' });
      if (passo !== 'falha') return Promise.resolve({ ok: false, motivo: 'passo' });
      passo = 'apagando';
      return executar();
    },
  };
}
