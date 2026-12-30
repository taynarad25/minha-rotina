// Fluxo do humor do dia (E2-F4-H1, D80 e D81), SEM tela: guardar, tirar e o pendente em memória.
// A tela (telas/terapia-humor.js) só desenha o que este fluxo diz e chama estes métodos.
//
// Regras:
//  - o humor mora DENTRO do cofre (cofre.lerDados / cofre.gravarDados); aqui nada vai a localStorage,
//    sessionStorage, URL ou console. O pendente (a carinha marcada e ainda não guardada) é só uma
//    variável em memória: { dia, nota }. Recarregar ou fechar descarta;
//  - uma operação por vez (fila): o cofre recusa duas gravações cruzadas (conflito-gravacao);
//  - toda gravação lê antes (lerDados), confere o formato (classificar) e grava o dia dela
//    preservando o resto. Se outra aba gravou no meio (conflito-gravacao), repete UMA vez;
//  - dado que não é do formato conhecido (versão nova ou ilegível) NUNCA é sobrescrito;
//  - erros viram motivos fixos ('trancou', 'ilegivel', 'nao-guardou'); o erro original não sai daqui;
//  - o dia da tela é fixado quando ela é desenhada e o pendente leva o PRÓPRIO dia: atravessar a
//    meia-noite com a tela aberta grava no dia que está escrito na tela (D81).
import { classificar, humorDoDia, comHumor, semHumor, notaValida, podeGravar } from './humor.js';
import { diaValido } from '../dados/datas.js';

// "cofre": lerDados e gravarDados. "hoje": devolve AAAA-MM-DD (injetado para o teste).
// "aoCofreMudou": chamado quando o cofre mudou ou trancou no meio de guardar/tirar (a tela
// chama entrada.trancarPorFora() e redesenha; o pendente ainda está aqui para o aviso de "não guardado").
export function criarFluxoHumor({ cofre, hoje, aoCofreMudou = () => {} }) {
  let diaDaTela = null;     // AAAA-MM-DD fixado ao desenhar o cartão
  let guardado = null;      // nota guardada no diaDaTela (ou null)
  let ilegivel = false;     // o dado do cofre não é do formato conhecido: nada é gravado
  let carregado = false;    // abrir() já leu o cofre
  let pendente = null;      // { dia, nota }: marcada e ainda não guardada. SÓ em memória
  let aviso = null;         // { tipo: 'outro-humor', nota }: outra aba tinha outro humor neste dia
  let geracao = 0;          // sobe em descartar(): operação que termina depois não mexe no estado
  let fila = Promise.resolve();

  // Uma operação de cada vez. Um erro numa não trava a seguinte.
  function naFila(fn) {
    const r = fila.then(fn);
    fila = r.catch(() => {});
    return r;
  }

  const copiaPendente = () => (pendente === null ? null : { ...pendente });

  // Erro do cofre -> motivo fixo. O erro original nunca é repassado.
  function motivoDoErro(erro) {
    const codigo = erro && erro.name === 'ErroCofre' ? erro.codigo : null;
    if (codigo === 'cofre-mudou' || codigo === 'cofre-trancado') return 'trancou';
    return 'nao-guardou'; // falha-gravar, dados-grandes, cofre-quebrado, qualquer outro
  }

  // Lê, confere, grava o dia e, se der conflito com outra aba, repete UMA vez (fusão por dia).
  // "nota" = null significa tirar o humor do dia. "sabido" = o que a tela sabia do dia (para o aviso).
  // Devolve { ok: true, aviso } ou { ok: false, motivo } (motivo: 'trancou' | 'ilegivel' | 'nao-guardou').
  async function gravarDia(dia, nota, sabido) {
    let outro = null;
    for (let tentativa = 1; tentativa <= 2; tentativa++) {
      let dados;
      try {
        dados = await cofre.lerDados(); // também atualiza o texto que o cofre conhece
      } catch (erro) {
        return { ok: false, motivo: motivoDoErro(erro) };
      }
      if (!podeGravar(dados)) return { ok: false, motivo: 'ilegivel' };
      // Havia no disco outro humor neste dia, diferente do que a tela sabia e do escolhido agora?
      const noDisco = humorDoDia(dados, dia);
      outro = nota !== null && noDisco !== null && noDisco !== sabido && noDisco !== nota ? noDisco : null;
      const novo = nota === null ? semHumor(dados, dia) : comHumor(dados, dia, nota);
      if (novo === null) return { ok: false, motivo: 'nao-guardou' }; // dia ou nota inválidos
      try {
        await cofre.gravarDados(novo);
        return { ok: true, aviso: outro === null ? null : { tipo: 'outro-humor', nota: outro } };
      } catch (erro) {
        const codigo = erro && erro.name === 'ErroCofre' ? erro.codigo : null;
        if (codigo === 'conflito-gravacao' && tentativa === 1) continue; // lê de novo e tenta mais uma vez
        return { ok: false, motivo: motivoDoErro(erro) };
      }
    }
    return { ok: false, motivo: 'nao-guardou' };
  }

  // O cofre mudou no meio: avisa a tela (ela tranca por fora). O pendente ainda existe de propósito.
  function seTrancou(r) {
    if (!r.ok && r.motivo === 'trancou') aoCofreMudou();
    return r;
  }

  return {
    // ---- o que a tela lê (tudo síncrono) ----
    obterDia: () => diaDaTela,
    obterGuardado: () => guardado,
    obterPendente: () => copiaPendente(),
    obterAviso: () => (aviso === null ? null : { ...aviso }),
    estaIlegivel: () => ilegivel,
    estaCarregado: () => carregado,

    // Ao desenhar o cartão: fixa o dia da tela e lê o humor guardado. Com pendente, o dia dele
    // continua valendo (meia-noite); sem pendente, o dia é o de agora.
    // Devolve { ok: true } ou { ok: false, motivo } ('ilegivel' deixa o cartão desligado).
    abrir() {
      const g = geracao;
      return naFila(async () => {
        const dia = pendente !== null ? pendente.dia : hoje();
        let dados;
        try {
          dados = await cofre.lerDados();
        } catch (erro) {
          return seTrancou({ ok: false, motivo: motivoDoErro(erro) });
        }
        if (g !== geracao) return { ok: false, motivo: 'trancou' }; // descartado no meio: não mexe em nada
        diaDaTela = dia;
        ilegivel = !podeGravar(dados);
        guardado = ilegivel ? null : humorDoDia(dados, dia);
        carregado = true;
        return ilegivel ? { ok: false, motivo: 'ilegivel' } : { ok: true };
      });
    },

    // Ela tocou numa carinha: só marca (em memória). Tocar na que já está guardada volta a "como estava".
    // Devolve false se ainda não dá (não carregou, dado ilegível, nota inválida).
    escolher(nota) {
      if (!carregado || ilegivel || !notaValida(nota) || !diaValido(diaDaTela)) return false;
      aviso = null; // o aviso de outra aba some quando ela troca de carinha
      if (nota === guardado) { pendente = null; return true; }
      // O pendente mantém o PRÓPRIO dia (o da tela quando ela marcou).
      pendente = { dia: pendente !== null ? pendente.dia : diaDaTela, nota };
      return true;
    },

    // "Deixar como estava": larga a marcação sem gravar nada.
    desistir() { pendente = null; aviso = null; },

    // "Guardar": grava o pendente. Devolve { ok: true, aviso } ou { ok: false, motivo }.
    // Em falha a marcação continua em memória (nada se perde).
    guardar() {
      const g = geracao;
      return naFila(async () => {
        const p = copiaPendente();
        if (p === null) return { ok: false, motivo: 'nada' };
        const sabido = p.dia === diaDaTela ? guardado : null;
        const r = seTrancou(await gravarDia(p.dia, p.nota, sabido));
        if (g !== geracao) return r; // trancou/descartou no meio: nada de estado nem de tela
        if (r.ok) {
          // Só zera se ainda é a mesma marcação (ela pode ter trocado de carinha enquanto gravava).
          if (pendente !== null && pendente.dia === p.dia && pendente.nota === p.nota) pendente = null;
          if (p.dia === diaDaTela) guardado = p.nota;
          aviso = r.aviso;
        } else if (r.motivo === 'ilegivel') {
          ilegivel = true;
        }
        return r;
      });
    },

    // "Tirar o humor de hoje" (a tela já confirmou). Devolve { ok: true } ou { ok: false, motivo }.
    tirar() {
      const g = geracao;
      return naFila(async () => {
        if (!carregado || !diaValido(diaDaTela)) return { ok: false, motivo: 'nada' };
        const dia = diaDaTela;
        const r = seTrancou(await gravarDia(dia, null, guardado));
        if (g !== geracao) return r.ok ? { ok: true } : r;
        if (r.ok) {
          guardado = null;
          aviso = null;
          if (pendente !== null && pendente.dia === dia) pendente = null; // tirou o dia: a marcação dele vai junto
        } else if (r.motivo === 'ilegivel') {
          ilegivel = true;
        }
        return r.ok ? { ok: true } : r;
      });
    },

    // Usado pela entrada ao trancar (gravarPendente). Grava o pendente que ela entregou e LANÇA
    // erro se não conseguir (a entrada decide). Não chama aoCofreMudou: a própria entrada já trata.
    // Se a fila já guardou esse mesmo pendente (a corrida do esconder durante "Guardar"), não repete.
    gravarPendente(p) {
      const g = geracao;
      return naFila(async () => {
        if (pendente === null) return; // já guardado (ou descartado) por outra operação da fila
        const alvo = p && diaValido(p.dia) && notaValida(p.nota) ? p : pendente;
        const sabido = alvo.dia === diaDaTela ? guardado : null;
        const r = await gravarDia(alvo.dia, alvo.nota, sabido);
        if (!r.ok) throw new Error(r.motivo); // mensagem fixa, nunca o erro original
        if (g !== geracao) return;
        if (pendente !== null && pendente.dia === alvo.dia && pendente.nota === alvo.nota) pendente = null;
        if (alvo.dia === diaDaTela) guardado = alvo.nota;
        aviso = r.aviso;
      });
    },

    // A chave foi descartada (trancou): esquece tudo. Operação em andamento não mexe mais em nada.
    descartar() {
      geracao++;
      pendente = null;
      aviso = null;
      guardado = null;
      diaDaTela = null;
      ilegivel = false;
      carregado = false;
    },
  };
}
