// Entrar na aba Terapia com o PIN e trancar (E2-F2-H2, partes 1 e 2), como uma máquina simples, SEM tela.
// A tela (telas/terapia.js e telas/terapia-entrar.js) só desenha o estado atual e chama estas funções.
//
// Estados:  trancada -> abrindo -> aberta -> (falha-gravacao) -> trancada
//           aberta -> trancando -> trancada          (pagehide ou tempo: grava e tranca; nesse tempo
//                                                     entrar() responde 'ocupado')
//           aberta -> trancando -> afastada -> aberta (escondeu o app ou saiu da aba: a terapia sai
//                                                     da tela, a chave fica; voltar antes de 1 min
//                                                     não pede o PIN, D55)
//           afastada -> trancada                     (passou do tempo, ou o relógio andou para trás)
//           trancada -> esqueci -> trancada          ("Esqueci o PIN": código de recuperação)
//           esqueci -> aberta                        (PIN novo gravado: aposRedefinir, E2-F2-H3)
//           trancada -> aberta                       (cópia da terapia restaurada: aposRestaurar, E2-F3-H2)
//
// Regras de segurança (docs/terapia-seguranca.md, exigências 3 a 9):
//  - o PIN NUNCA é guardado aqui: ele só passa como argumento de entrar() e vai direto ao cofre;
//  - PIN errado tem SEMPRE a mesma mensagem; qualquer outro erro do cofre (inclusive TypeError)
//    vira outra mensagem FIXA, sem detalhe. O erro original nunca é repassado nem registrado;
//  - ao trancar, os dados pendentes são gravados ANTES de a chave ser descartada;
//  - parte 2: o freio (freio.js) manda esperar após 5 erros seguidos, e o bloqueio por tempo
//    (bloqueio-tempo.js) tranca com 1 min fora ou 10 min parada. Só o erro 'segredo-errado'
//    conta para o freio; cofre quebrado, TypeError e outros NÃO contam;
//  - nada aqui usa console, localStorage, sessionStorage, URL ou variável global.
//
// Quem usa o quê (a tela chama cada um em um momento):
//   afastar         = visibilitychange (app escondido) e saída da aba Terapia
//   aoEsconder      = pagehide (a página está saindo de vez)
//   trancarPorTempo = o cronômetro do bloqueio-tempo.js (1 min fora ou 10 min parada)
//
// O cofre vem de fora (injetado) para o teste poder usar o de verdade ou um de mentira.
import { validarPin } from './pin-regras.js';
import { criarBloqueioTempo } from './bloqueio-tempo.js';
import { ehSegredoErrado } from './erro-cofre.js';

// ---------- Textos fixos ----------
export const MENSAGENS_ENTRAR = {
  incorreto: 'PIN incorreto. Tente de novo.',
  inesperado: 'Não foi possível abrir agora. Tente de novo.',
  trancada: 'A terapia foi trancada.',
  'trancada-apoio': 'Ela tranca sozinha depois de um tempo sem usar ou quando você fica um tempo fora do app. Digite o PIN para entrar.',
  // Trancou antes de gravar a troca do PIN (E2-F2-H4): nada foi trocado.
  'pin-nao-trocado': 'A terapia foi trancada antes de trocar o PIN. Seu PIN continua o mesmo. Digite-o para entrar.',
  // Outra aba mudou o cofre (apagou, restaurou, trocou o PIN): esta aba trancou na hora (E2-F2-H7).
  'trancada-outra-aba': 'Por segurança, a terapia foi trancada porque foi mudada em outra aba. Entre de novo com o PIN (se você trocou o PIN lá, use o PIN novo).',
  'trancada-sem-salvar': 'A terapia foi trancada. Parte do que você escreveu pode não ter sido salva.',
  'ja-existe':
    'Já havia uma terapia protegida neste aparelho. O código que você acabou de anotar não vale; use o PIN e o código antigos.',
  // Humor marcado e não guardado (E2-F4-H1): textos do design. Nunca dizem qual foi a nota.
  'gravacao-falhou': 'Não foi possível guardar o humor que você marcou. A terapia continua aberta.',
  'gravacao-falhou-apoio': 'Se trancar agora, o humor marcado não será guardado.',
  // R1 (tempo ou esconder, gravou), R2 (botão "Trancar agora", gravou), R3 (não gravou), R4 (trancada por fora).
  'humor-r1': 'A terapia foi trancada. O humor que você tinha marcado foi guardado.',
  'humor-r2': 'A terapia foi trancada. O humor que você marcou foi guardado.',
  'humor-r3': 'A terapia foi trancada. O humor que você marcou não foi guardado. Depois de entrar, marque de novo.',
  'humor-r4': 'Por segurança, a terapia foi trancada porque foi mudada em outra aba. O humor que você marcou não foi guardado. Entre de novo com o PIN (se você trocou o PIN lá, use o PIN novo) e marque de novo.',
  // Quando outro recado já ocupa a faixa (ex.: PIN trocado), o humor entra como segunda linha.
  'humor-extra-guardado': 'O humor que você marcou foi guardado.',
  'humor-extra-nao-guardado': 'O humor que você marcou não foi guardado. Depois de entrar, marque de novo.',
  // Parte 2: espera depois de erros seguidos (textos do docs/design.md).
  'espera-apoio': 'Isso é só uma pausa. Sua terapia está protegida e nada foi apagado.',
  'espera-fim': 'Pode tentar de novo.',
};

// "Mais 2 tentativas antes de esperar." / "Mais 1 tentativa antes de esperar." (singular certo)
export function textoTentativas(n) {
  return `Mais ${n} ${n === 1 ? 'tentativa' : 'tentativas'} antes de esperar.`;
}

// "Muitas tentativas. Tente de novo em 0:30." (a contagem vem pronta, como m:ss)
export function textoEspera(contagem) {
  return `Muitas tentativas. Tente de novo em ${contagem}.`;
}

// "cofre" precisa ter: abrirComPin, trancar, gravarDados.
// "freio" (freio.js): podeTentar, aoErrar, aoAcertar, tentativasRestantes. A tela sempre passa um.
// "relogio": { agora, agendar, cancelar } opcionais, só para o teste controlar o tempo.
// "aoTrancarSozinha": a tela redesenha quando o TEMPO tranca (ninguém tocou em nada).
// "obterPendente" devolve o que ainda não foi salvo (ou null). É SÍNCRONO: só lê uma variável em memória.
// "gravarPendente(pendente)" grava esse pendente (padrão: cofre.gravarDados, que serve para quem
// pendura o objeto de dados inteiro). O humor (E2-F4-H1) passa o seu: o pendente dele é só
// { dia, nota }, e gravar exige ler, juntar e gravar.
// "aoDescartar()" é chamado sempre que a chave é descartada: o pendente nunca sobrevive a ela.
export function criarEntrada({
  cofre,
  obterPendente = () => null,
  gravarPendente = (pendente) => cofre.gravarDados(pendente),
  aoDescartar = () => {},
  freio = null,
  relogio = {},
  aoTrancarSozinha = () => {},
}) {
  const bloqueio = criarBloqueioTempo({ ...relogio, aoVencer: () => trancarPorTempo() });
  let estado = 'trancada';
  // Faixa de recado. Na tela do PIN:
  //   'trancada' | 'trancada-sem-salvar' | 'ja-existe' | 'pin-novo-escondeu' | 'copia-escondeu' | 'pin-nao-trocado'.
  // Na terapia aberta: 'pin-novo' (E2-F2-H3), 'copia-restaurada' (E2-F3-H2) e 'pin-trocado' (E2-F2-H4).
  // Na tela do PIN também: 'pin-trocado-trancou' (a terapia trancou no meio da troca do PIN).
  let recado = null;
  let ocupado = false;      // uma abertura ou um trancar está em andamento (sem clique duplo)
  let diaRestaurado = null; // AAAA-MM-DD da cópia restaurada (só para a faixa de sucesso; não é segredo)
  let esconderNoMeio = false; // o app foi escondido enquanto o PIN era conferido
  let voltouNoMeio = false;   // voltou ao app enquanto ainda gravava para sair
  // Aviso sobre o humor marcado, SEPARADO do recado (para não apagar "PIN trocado" etc.), só na tela do PIN:
  //   'guardado' | 'nao-guardado' | null (nada pendente: nenhuma frase sobre humor).
  let avisoHumor = null;
  let gravouNoAfastar = false; // gravou o pendente ao se afastar (a chave ainda vive): vale para o aviso depois
  const estaAberta = () => estado === 'aberta' || estado === 'falha-gravacao';

  // Zera os avisos "no meio" para uma flag velha nunca vazar para a próxima saída.
  function reiniciarFlags() {
    esconderNoMeio = false;
    voltouNoMeio = false;
    gravouNoAfastar = false;
  }

  // Grava o que estiver pendente enquanto a chave ainda está viva (exigência 6).
  // Devolve true se havia pendente e gravou, false se não havia nada.
  // Lança erro se não conseguir; quem chama decide o que fazer.
  async function gravarAntesDeTrancar() {
    const pendente = obterPendente();
    if (pendente === null || pendente === undefined) return false;
    await gravarPendente(pendente);
    return true;
  }

  // Decide o aviso do humor e joga o pendente fora. Lê o pendente ANTES de descartar.
  // "gravou": o pendente foi gravado antes de trancar. Sem isso, pendente que ainda existe = não guardado.
  function descartarPendente(gravou) {
    const havia = obterPendente() !== null && obterPendente() !== undefined;
    if (gravou) avisoHumor = 'guardado';
    else if (havia) avisoHumor = 'nao-guardado';
    else if (estado !== 'trancada') avisoHumor = null; // (já trancada: mantém o aviso que um trancar anterior deixou)
    aoDescartar();
  }

  // Descarta a chave e vai para a tela do PIN.
  function trancarDeVez(novoRecado, { gravou = false } = {}) {
    bloqueio.parar(); // o cronômetro não fica vivo depois de trancar
    const gravouAntes = gravou || gravouNoAfastar;
    descartarPendente(gravouAntes);
    reiniciarFlags();
    cofre.trancar();
    estado = 'trancada';
    recado = novoRecado;
  }

  // Passou do tempo? Então tranca; senão volta a mostrar a terapia aberta.
  function conferirVolta() {
    // "!estaAtivo()": o cronômetro já venceu e desligou o bloqueio, então não há o que conferir: tranca.
    if (bloqueio.voltou() || !bloqueio.estaAtivo()) trancarDeVez('trancada');
    else {
      // Voltou a tempo: o "gravou ao afastar" já cumpriu o papel. Sem zerar, um trancar
      // posterior diria "foi guardado" sobre uma marcação nova que não foi.
      gravouNoAfastar = false;
      estado = 'aberta';
    }
  }

  // Chamado pelo bloqueio quando o tempo venceu (1 min fora ou 10 min parada).
  // Salva antes (gancho), descarta a chave e avisa a tela para redesenhar.
  async function trancarPorTempo() {
    if (!(estaAberta() || estado === 'afastada')) return; // 'trancando': o afastar() termina o serviço
    const eraFalha = estado === 'falha-gravacao';
    estado = 'trancando';
    let salvou = true;
    let gravou = false;
    try {
      gravou = await gravarAntesDeTrancar();
    } catch {
      salvou = false;
    }
    if (estado !== 'trancando') return;
    trancarDeVez(salvou && !eraFalha ? 'trancada' : 'trancada-sem-salvar', { gravou });
    aoTrancarSozinha();
  }

  return {
    obterEstado: () => estado,
    obterRecado: () => recado,
    obterDiaRestaurado: () => diaRestaurado,
    // A faixa some quando ela começa a digitar ou entra.
    limparRecado() { recado = null; avisoHumor = null; },
    // 'guardado' | 'nao-guardado' | null: o aviso do humor na tela do PIN (separado do recado).
    obterAvisoHumor: () => avisoHumor,
    estaAberta,
    estaOcupada: () => ocupado,

    // PIN digitado. Devolve { ok: true } ou { ok: false, motivo }:
    //   'nao-numerico' | 'tamanho'  (nada foi ao cofre)
    //   'ocupado'                   (já tem uma abertura em andamento: o 2º clique não faz nada)
    //   'espera'                    (o freio mandou esperar; vem junto "segundos"; o cofre nem foi chamado)
    //   'incorreto'                 (PIN errado)
    //   'inesperado'                (qualquer outro erro do cofre)
    async entrar(pin) {
      if (estado !== 'trancada' || ocupado) return { ok: false, motivo: 'ocupado' };
      // Em espera, o cofre nem é chamado (o freio vem antes de tudo).
      const vez = freio ? freio.podeTentar() : { ok: true };
      if (!vez.ok) return { ok: false, motivo: 'espera', segundos: vez.segundos };
      const valido = typeof pin === 'string' ? validarPin(pin) : { ok: false, motivo: 'tamanho' };
      // Aqui NÃO recusamos PIN "fácil" (isso é só na criação); só o formato.
      if (!valido.ok && valido.motivo !== 'obvio') return { ok: false, motivo: valido.motivo };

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
        if (ehSegredoErrado(erro)) {
          if (freio) freio.aoErrar();
          return { ok: false, motivo: 'incorreto' };
        }
        return { ok: false, motivo: 'inesperado' };
      }
      ocupado = false;
      if (freio) freio.aoAcertar(); // PIN certo zera os erros seguidos
      if (esconderNoMeio) {
        // O app foi escondido enquanto o PIN era conferido: não deixa aberto.
        trancarDeVez('trancada');
        return { ok: false, motivo: 'escondido' };
      }
      estado = 'aberta';
      recado = null;
      avisoHumor = null;
      bloqueio.iniciar(); // começa a contar os 10 minutos parada
      return { ok: true };
    },

    // "Trancar agora" (e "Tentar guardar de novo"): grava antes; se falhar, NÃO tranca e avisa.
    async trancarAgora() {
      if (!estaAberta() || ocupado) return { ok: false, motivo: 'ocupado' };
      ocupado = true;
      let gravou;
      try {
        gravou = await gravarAntesDeTrancar();
      } catch {
        ocupado = false;
        // Se o app foi escondido durante a gravação, o aoEsconder() já cuidou de tudo
        // (estado 'trancando'/'trancada' e o recado): não sobrescrever.
        if (!estaAberta()) return { ok: false, motivo: 'ocupado' };
        // Conserto (E2-F4-H1): se o cofre se trancou sozinho (cofre-mudou: outra aba apagou, restaurou
        // ou trocou o PIN), a terapia NÃO continua aberta. Tranca de vez, com o aviso de não guardado.
        if (!cofre.estaAberto()) {
          trancarDeVez('trancada-outra-aba');
          return { ok: false, motivo: 'trancou' };
        }
        estado = 'falha-gravacao'; // continua aberta; a tela mostra "Tentar guardar de novo"
        return { ok: false, motivo: 'gravacao' };
      }
      ocupado = false;
      if (!estaAberta()) return { ok: false, motivo: 'ocupado' }; // idem: já foi trancada por fora
      trancarDeVez(null, { gravou }); // ela mesma trancou: sem faixa de recado (o aviso do humor é à parte)
      return { ok: true };
    },

    // "Trancar mesmo assim": tranca sem salvar, por escolha dela.
    trancarMesmoAssim() {
      if (!estaAberta()) return;
      trancarDeVez(null);
    },

    // O app foi escondido, a aba foi trocada ou a página está saindo: não dá tempo de perguntar.
    // Tenta salvar e tranca de qualquer jeito; se não salvou, o recado de volta avisa.
    // (Usado quando a PÁGINA está saindo, pagehide. Esconder o app sem sair da página usa afastar().)
    async aoEsconder() {
      if (estado === 'abrindo') { esconderNoMeio = true; return; }
      // Já estava afastada (e gravada): a página está saindo, então descarta a chave também.
      if (estado === 'afastada') { trancarDeVez('trancada'); return; }
      if (!estaAberta()) return;
      // A tela já pode redesenhar como trancada: mudamos o estado ANTES de salvar.
      let salvou = true;
      let gravou = false;
      const eraFalha = estado === 'falha-gravacao';
      estado = 'trancando';
      try {
        gravou = await gravarAntesDeTrancar();
      } catch {
        salvou = false;
      }
      // Outra coisa já trancou no meio (ex.: o "Guardar" em andamento viu o cofre mudado): o recado
      // e o aviso dela valem. Trancar de novo diria "foi guardado" sem ter sido.
      if (estado !== 'trancando') return;
      // Se já estava na tela de falha, o que não foi salvo continua sem salvar.
      trancarDeVez(salvou && !eraFalha ? 'trancada' : 'trancada-sem-salvar', { gravou });
    },

    // O app foi escondido ou ela saiu da aba Terapia, MAS a regra de tempo ainda vale (D43, D55):
    // a terapia sai da tela na hora (estado 'trancando' e depois 'afastada'), o que estava
    // pendente é gravado, e a CHAVE continua viva até passar 1 minuto fora. Se não conseguir
    // gravar, tranca de vez (o recado ao voltar avisa).
    async afastar() {
      if (estado === 'abrindo') { esconderNoMeio = true; return; }
      if (!estaAberta()) return;
      if (recado === 'pin-novo') recado = null; // a faixa do PIN novo vale só enquanto está na tela
      if (recado === 'copia-restaurada') recado = null; // idem a da cópia restaurada
      if (recado === 'pin-trocado') recado = null; // idem a do PIN trocado
      voltouNoMeio = false; // começa limpo: só vale um "voltei" que chegar durante ESTA gravação
      bloqueio.saiu();
      const eraFalha = estado === 'falha-gravacao';
      estado = 'trancando';
      let salvou = true;
      let gravou = false;
      try {
        gravou = await gravarAntesDeTrancar();
      } catch {
        salvou = false;
      }
      if (estado !== 'trancando') return; // algo já trancou no meio (trancarJa)
      const bom = salvou && !eraFalha;
      // O tempo venceu enquanto gravava, ou não salvou: tranca agora.
      if (!bom || !bloqueio.estaAtivo()) { trancarDeVez(bom ? 'trancada' : 'trancada-sem-salvar', { gravou }); return; }
      // A chave fica: o pendente já está gravado; o aviso "guardado" só aparece quando trancar de vez.
      gravouNoAfastar = gravou;
      estado = 'afastada';
      if (voltouNoMeio) { voltouNoMeio = false; conferirVolta(); }
    },

    // Ela voltou (app visível de novo ou aba Terapia aberta). Confere a hora ANTES de mostrar
    // qualquer coisa: passou do tempo, ou o relógio andou para trás, tranca.
    voltar() {
      if (estado === 'trancando') { voltouNoMeio = true; return; }
      if (estado !== 'afastada') return;
      conferirVolta();
    },

    // Toque ou tecla no app: reinicia a contagem da parada (ou tranca, se o relógio está estranho).
    tocou() { if (estaAberta()) bloqueio.tocou(); },

    // Quanto falta esperar por causa de erros seguidos: { ok: true } ou { ok: false, segundos }.
    verEspera: () => (freio ? freio.podeTentar() : { ok: true }),
    // 2, 1 ou null: tentativas que faltam antes da espera (frase da tela).
    tentativasRestantes: () => (freio ? freio.tentativasRestantes() : null),

    // A página voltou do cache do navegador (pageshow) e a gravação do "esconder" pode ter sido
    // interrompida: não sobra chave aberta. Tranca na hora, sem esperar.
    trancarJa() {
      if (estado === 'trancada') return;
      // "Esqueci o PIN" em andamento: o fluxo (fluxo-esqueci.js) descarta o que é dele; aqui só
      // garantimos que nenhuma chave fique aberta por trás.
      if (estado === 'esqueci') { aoDescartar(); cofre.trancar(); return; }
      // Abrindo: o entrar() ainda vai terminar e poria 'aberta'. Deixa ele trancar ao acabar.
      if (estado === 'abrindo') { esconderNoMeio = true; return; }
      trancarDeVez('trancada-sem-salvar');
    },

    // Outra aba mudou o cofre (evento "storage", E2-F2-H7): o cofre já foi trancado por quem avisou.
    // Aqui só voltamos à tela do PIN, sem apagar nada e sem gravar (a chave antiga não vale mais).
    // Não mexe em 'trancada' (nada a fazer), em 'esqueci' (esse fluxo já se protege) nem em 'abrindo'
    // (o entrar() ainda vai terminar e o cofre conferir). Devolve true se a tela precisa redesenhar.
    trancarPorFora() {
      if (estado === 'trancada' || estado === 'esqueci' || estado === 'abrindo') return false;
      trancarDeVez('trancada-outra-aba');
      return true;
    },

    // Cofre criado em outra aba: o que ela acabou de anotar não vale.
    avisarJaExiste() {
      bloqueio.parar();
      descartarPendente(false);
      reiniciarFlags();
      cofre.trancar();
      estado = 'trancada';
      recado = 'ja-existe';
    },

    // Depois de apagar a terapia (E2-F3-H3): volta ao repouso, sem recado, sem cronômetro vivo.
    aposApagar() {
      bloqueio.parar();
      descartarPendente(false);
      avisoHumor = null; // a terapia foi apagada: não há o que avisar sobre o humor
      reiniciarFlags();
      cofre.trancar();
      estado = 'trancada';
      recado = null;
      ocupado = false;
    },

    // Depois de GRAVAR o PIN novo com o código (E2-F2-H3): o cofre já está aberto (o cofre só abre
    // depois de gravar). Abre a terapia, começa o bloqueio por tempo e só agora zera o freio.
    // "escondeu": o app foi escondido enquanto gravava; o PIN novo vale, mas a terapia tranca em
    // seguida e a tela do PIN mostra "PIN novo criado. Entre com ele.".
    // Só vale vindo do estado 'esqueci'; fora dele, por segurança, só tranca.
    aposRedefinir({ escondeu = false } = {}) {
      if (estado !== 'esqueci') { aoDescartar(); cofre.trancar(); return { ok: false, motivo: 'passo' }; }
      if (freio) freio.aoAcertar();
      reiniciarFlags();
      ocupado = false;
      if (escondeu) {
        trancarDeVez('pin-novo-escondeu');
        return { ok: true, escondeu: true };
      }
      estado = 'aberta';
      recado = 'pin-novo'; // a tela da terapia aberta mostra a faixa "PIN novo criado..."
      bloqueio.iniciar(); // começa a contar os 10 minutos parada
      return { ok: true, escondeu: false };
    },

    // Depois de GRAVAR a cópia da terapia (E2-F3-H2, parte 2): o cofre já está aberto, com o PIN novo.
    // Só vale com a terapia trancada (estado 'trancada'); fora disso, por segurança, só tranca.
    // "escondeu": o app foi escondido enquanto gravava; o PIN novo vale, a terapia tranca e a tela do
    // PIN mostra "Terapia restaurada. Entre com o PIN novo.".
    aposRestaurar({ escondeu = false, dia = null } = {}) {
      if (estado !== 'trancada' || ocupado) { aoDescartar(); cofre.trancar(); return { ok: false, motivo: 'passo' }; }
      if (freio) freio.aoAcertar();
      reiniciarFlags();
      if (escondeu) {
        trancarDeVez('copia-escondeu');
        return { ok: true, escondeu: true };
      }
      estado = 'aberta';
      recado = 'copia-restaurada';
      diaRestaurado = dia;
      bloqueio.iniciar(); // começa a contar os 10 minutos parada
      return { ok: true, escondeu: false };
    },

    // Depois de GRAVAR o PIN novo na terapia ABERTA (E2-F2-H4): o PIN novo já vale e o freio já foi zerado
    // pelo fluxo. Se o cofre trancou no meio, se ela escondeu o app ou se a terapia já não está aberta
    // aqui, a terapia NÃO fica aberta por trás: tranca e a tela do PIN diz "PIN trocado. Entre com o PIN novo.".
    // Senão a terapia continua aberta, com a faixa "PIN trocado. Sua terapia continua aberta.".
    aposTrocarPin({ escondeu = false, trancou = false } = {}) {
      if (escondeu || trancou || !estaAberta() || !cofre.estaAberto()) {
        trancarDeVez('pin-trocado-trancou');
        return { ok: true, trancou: true };
      }
      recado = 'pin-trocado';
      return { ok: true, trancou: false };
    },

    // A terapia trancou ANTES de gravar a troca do PIN: nada foi trocado, o PIN antigo continua valendo.
    aposTrocarNaoGravou() {
      trancarDeVez('pin-nao-trocado');
      return { ok: true };
    },

    // "Esqueci o PIN": a tela do código e dos passos do PIN novo (fluxo-esqueci.js).
    irParaEsqueci() { if (estado === 'trancada' && !ocupado) estado = 'esqueci'; },
    voltarDoEsqueci() { if (estado === 'esqueci') estado = 'trancada'; },
  };
}
