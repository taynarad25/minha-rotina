// Entrar na aba Terapia com o PIN e trancar (E2-F2-H2, parte 1), como uma máquina simples, SEM tela.
// A tela (telas/terapia.js e telas/terapia-entrar.js) só desenha o estado atual e chama estas funções.
//
// Estados:  trancada -> abrindo -> aberta -> (falha-gravacao) -> trancada
//           aberta -> trancando -> trancada          (app escondido: grava e tranca; nesse tempo
//                                                     entrar() responde 'ocupado')
//           trancada -> esqueci -> trancada          ("Esqueci o PIN: em breve")
//
// Regras de segurança (docs/terapia-seguranca.md, exigências 3 a 9):
//  - o PIN NUNCA é guardado aqui: ele só passa como argumento de entrar() e vai direto ao cofre;
//  - PIN errado tem SEMPRE a mesma mensagem; qualquer outro erro do cofre (inclusive TypeError)
//    vira outra mensagem FIXA, sem detalhe. O erro original nunca é repassado nem registrado;
//  - ao trancar, os dados pendentes são gravados ANTES de a chave ser descartada;
//  - nada aqui usa console, localStorage, sessionStorage, URL ou variável global.
//
// O cofre vem de fora (injetado) para o teste poder usar o de verdade ou um de mentira.
import { validarPin } from './pin-regras.js';

// ---------- Textos fixos ----------
export const MENSAGENS_ENTRAR = {
  incorreto: 'PIN incorreto. Tente de novo.',
  inesperado: 'Não foi possível abrir agora. Tente de novo.',
  trancada: 'A terapia foi trancada.',
  // Parte 1: só tranca ao sair do app ou da aba. Quando existir o bloqueio por tempo (parte 2),
  // volta o texto sobre trancar sozinha depois de um tempo sem usar.
  'trancada-apoio': 'Ela tranca quando você sai do app ou da aba. Digite o PIN para entrar.',
  'trancada-sem-salvar': 'A terapia foi trancada. Parte do que você escreveu pode não ter sido salva.',
  'ja-existe':
    'Já havia uma terapia protegida neste aparelho. O código que você acabou de anotar não vale; use o PIN e o código antigos.',
  'gravacao-falhou': 'Não foi possível salvar o que você escreveu. A terapia continua aberta.',
  'gravacao-falhou-apoio': 'Se trancar agora, o que não foi salvo pode se perder.',
};

// ---------- Constantes da PARTE 2 (ainda NÃO usadas; ficam aqui para ter um lugar só) ----------
// Freio: a cada 5 erros seguidos, espera 30 s, 1 min, 5 min, 15 min (e fica em 15 min).
export const ERROS_ATE_ESPERAR = 5;
export const ESPERAS_SEGUNDOS = [30, 60, 300, 900];
// Bloqueio por tempo (D43): 1 minuto fora do app, 10 minutos parada.
export const TEMPO_FORA_MS = 60 * 1000;
export const TEMPO_PARADA_MS = 10 * 60 * 1000;

// Gancho do freio (parte 2). Hoje não faz nada: sempre deixa tentar.
// A parte 2 troca por um freio de verdade que guarda os dois números no aparelho.
export const FREIO_NENHUM = {
  podeTentar: () => ({ ok: true }),
  aoErrar: () => {},
  aoAcertar: () => {},
};

// "cofre" precisa ter: abrirComPin, trancar, gravarDados.
// "obterPendente" devolve o objeto que ainda não foi salvo (ou null). Hoje não há campo de
// texto, então não há pendente; a E2-F4 liga os campos reais aqui (gancho "salvar antes de trancar").
export function criarEntrada({ cofre, obterPendente = () => null, freio = FREIO_NENHUM }) {
  let estado = 'trancada';
  let recado = null;        // faixa na tela Entrar: 'trancada' | 'trancada-sem-salvar' | 'ja-existe' | null
  let ocupado = false;      // uma abertura ou um trancar está em andamento (sem clique duplo)
  let esconderNoMeio = false; // o app foi escondido enquanto o PIN era conferido

  // Grava o que estiver pendente enquanto a chave ainda está viva (exigência 6).
  // Lança erro se não conseguir; quem chama decide o que fazer.
  async function gravarAntesDeTrancar() {
    const pendente = obterPendente();
    if (pendente === null || pendente === undefined) return;
    await cofre.gravarDados(pendente);
  }

  // Descarta a chave e vai para a tela do PIN.
  function trancarDeVez(novoRecado) {
    cofre.trancar();
    estado = 'trancada';
    recado = novoRecado;
  }

  const estaAberta = () => estado === 'aberta' || estado === 'falha-gravacao';

  return {
    obterEstado: () => estado,
    obterRecado: () => recado,
    // A faixa some quando ela começa a digitar ou entra.
    limparRecado() { recado = null; },
    estaAberta,
    estaOcupada: () => ocupado,

    // PIN digitado. Devolve { ok: true } ou { ok: false, motivo }:
    //   'nao-numerico' | 'tamanho'  (nada foi ao cofre)
    //   'ocupado'                   (já tem uma abertura em andamento: o 2º clique não faz nada)
    //   'espera'                    (parte 2: o freio mandou esperar)
    //   'incorreto'                 (PIN errado)
    //   'inesperado'                (qualquer outro erro do cofre)
    async entrar(pin) {
      if (estado !== 'trancada' || ocupado) return { ok: false, motivo: 'ocupado' };
      const valido = typeof pin === 'string' ? validarPin(pin) : { ok: false, motivo: 'tamanho' };
      // Aqui NÃO recusamos PIN "fácil" (isso é só na criação); só o formato.
      if (!valido.ok && valido.motivo !== 'obvio') return { ok: false, motivo: valido.motivo };
      const vez = freio.podeTentar();
      if (!vez.ok) return { ok: false, motivo: 'espera', ...vez };

      ocupado = true;
      estado = 'abrindo';
      esconderNoMeio = false;
      try {
        await cofre.abrirComPin(pin);
      } catch (erro) {
        ocupado = false;
        estado = 'trancada';
        // Só o ErroCofre "segredo-errado" é PIN errado. Todo o resto (TypeError, cofre
        // quebrado, falta de memória...) vira a mesma mensagem fixa, sem detalhe.
        if (erro && erro.name === 'ErroCofre' && erro.codigo === 'segredo-errado') {
          freio.aoErrar();
          return { ok: false, motivo: 'incorreto' };
        }
        return { ok: false, motivo: 'inesperado' };
      }
      ocupado = false;
      freio.aoAcertar();
      if (esconderNoMeio) {
        // O app foi escondido enquanto o PIN era conferido: não deixa aberto.
        trancarDeVez('trancada');
        return { ok: false, motivo: 'escondido' };
      }
      estado = 'aberta';
      recado = null;
      return { ok: true };
    },

    // "Trancar agora" (e "Tentar salvar de novo"): grava antes; se falhar, NÃO tranca e avisa.
    async trancarAgora() {
      if (!estaAberta() || ocupado) return { ok: false, motivo: 'ocupado' };
      ocupado = true;
      try {
        await gravarAntesDeTrancar();
      } catch {
        ocupado = false;
        // Se o app foi escondido durante a gravação, o aoEsconder() já cuidou de tudo
        // (estado 'trancando'/'trancada' e o recado): não sobrescrever.
        if (!estaAberta()) return { ok: false, motivo: 'ocupado' };
        estado = 'falha-gravacao'; // continua aberta; a tela mostra "Tentar salvar de novo"
        return { ok: false, motivo: 'gravacao' };
      }
      ocupado = false;
      if (!estaAberta()) return { ok: false, motivo: 'ocupado' }; // idem: já foi trancada por fora
      trancarDeVez(null); // ela mesma trancou: sem faixa de recado
      return { ok: true };
    },

    // "Trancar mesmo assim": tranca sem salvar, por escolha dela.
    trancarMesmoAssim() {
      if (!estaAberta()) return;
      trancarDeVez(null);
    },

    // O app foi escondido, a aba foi trocada ou a página está saindo: não dá tempo de perguntar.
    // Tenta salvar e tranca de qualquer jeito; se não salvou, o recado de volta avisa.
    async aoEsconder() {
      if (estado === 'abrindo') { esconderNoMeio = true; return; }
      if (!estaAberta()) return;
      // A tela já pode redesenhar como trancada: mudamos o estado ANTES de salvar.
      let salvou = true;
      const eraFalha = estado === 'falha-gravacao';
      estado = 'trancando';
      try {
        await gravarAntesDeTrancar();
      } catch {
        salvou = false;
      }
      // Se já estava na tela de falha, o que não foi salvo continua sem salvar.
      trancarDeVez(salvou && !eraFalha ? 'trancada' : 'trancada-sem-salvar');
    },

    // A página voltou do cache do navegador (pageshow) e a gravação do "esconder" pode ter sido
    // interrompida: não sobra chave aberta. Tranca na hora, sem esperar.
    trancarJa() {
      if (estado === 'trancada' || estado === 'esqueci') return;
      // Abrindo: o entrar() ainda vai terminar e poria 'aberta'. Deixa ele trancar ao acabar.
      if (estado === 'abrindo') { esconderNoMeio = true; return; }
      trancarDeVez('trancada-sem-salvar');
    },

    // Cofre criado em outra aba: o que ela acabou de anotar não vale.
    avisarJaExiste() {
      cofre.trancar();
      estado = 'trancada';
      recado = 'ja-existe';
    },

    // "Esqueci o PIN: em breve" (a E2-F2-H3 faz de verdade).
    irParaEsqueci() { if (estado === 'trancada' && !ocupado) estado = 'esqueci'; },
    voltarDoEsqueci() { if (estado === 'esqueci') estado = 'trancada'; },
  };
}
