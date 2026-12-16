// A ÚNICA porta de entrada dos dados. As telas só importam este arquivo.
// Todas as funções são assíncronas (async) de propósito: hoje os dados vêm do
// localStorage, mas na etapa 3 virão da nuvem, que demora. Assim as telas
// já nascem prontas, e só o armazenamento é trocado.

import * as armazenamento from './armazenamento-local.js';
import { agoraLocal, feitaEmValida } from './datas.js';
import { conferirTexto, foiConferido } from './validar-copia.js';
import { CORES, ICONES, NOME_SEM_AREA, normalizarNome, corValida, iconeValido, completarVisual } from './areas.js';
import { MAX_NOME_AREA } from './limites.js';

// ---- Tarefas ----
export async function listarTarefas() { return armazenamento.listar('tarefas'); }
export async function criarTarefa(tarefa) { return armazenamento.criar('tarefas', tarefa); }
// Regra do campo "feitaEm" (D30): o dia e a hora locais em que a tarefa foi marcada como feita.
//  - marcar feita (feita: true): grava feitaEm, mas só se a tarefa ainda não tiver (reenviar não muda a hora);
//    o Desfazer de um "desmarcar" manda o feitaEm original em mudancas.feitaEm; só vale se for texto
//    válido (feitaEmValida) e a tarefa ainda não tiver feitaEm. Senão grava-se a hora de agora;
//  - desmarcar (feita: false): apaga o campo;
//  - editar título, data, área ou observação: não mexe em feitaEm.
// Fica aqui (e não nas telas) para toda tela que marca tarefa seguir a mesma regra.
export async function atualizarTarefa(id, mudancas) {
  const novas = { ...mudancas };
  if (mudancas.feita === true) {
    const atual = armazenamento.listar('tarefas').find((t) => t.id === id);
    if (atual && typeof atual.feitaEm === 'string' && atual.feitaEm) delete novas.feitaEm; // já tem: mantém
    else novas.feitaEm = feitaEmValida(mudancas.feitaEm) ? mudancas.feitaEm : agoraLocal();
  } else if (mudancas.feita === false) {
    novas.feitaEm = null; // null = "sem data de conclusão" (ler null, undefined e ausente do mesmo jeito)
  }
  return armazenamento.atualizar('tarefas', id, novas);
}
export async function apagarTarefa(id) { return armazenamento.apagar('tarefas', id); }

// ---- Rotinas ----
export async function listarRotinas() { return armazenamento.listar('rotinas'); }
export async function criarRotina(rotina) { return armazenamento.criar('rotinas', rotina); }
export async function atualizarRotina(id, mudancas) { return armazenamento.atualizar('rotinas', id, mudancas); }
export async function apagarRotina(id) { return armazenamento.apagar('rotinas', id); }

// ---- Áreas (D41) ----
// As regras ficam AQUI (e não nas telas): toda tela que mexe em área segue as mesmas.
// Importante: criarArea, atualizarArea e removerArea não têm "await" entre ler e gravar.
// Como o armazenamento é síncrono, nada se mistura no meio (sem "corrida").
export async function listarAreas() { return armazenamento.listar('areas'); }

// Confere o nome. Devolve { nome } (já sem espaços nas pontas) ou { motivo } se houver problema.
// "idDaPropria" é a área que está sendo renomeada: ela não conta como repetida.
function conferirNome(nomeDigitado, idDaPropria) {
  const nome = typeof nomeDigitado === 'string' ? nomeDigitado.trim() : '';
  if (!nome) return { motivo: 'nome-vazio' };
  if (nome.length > MAX_NOME_AREA) return { motivo: 'nome-grande' };
  const chave = normalizarNome(nome);
  const repetido = chave === NOME_SEM_AREA
    || armazenamento.listar('areas').some((a) => a.id !== idDaPropria && normalizarNome(a.nome) === chave);
  if (repetido) return { motivo: 'nome-repetido' };
  return { nome };
}

// A primeira cor ainda não usada; se todas já foram usadas, a menos usada (a primeira em empate).
// Assim, com 6 ou mais áreas, as cores voltam ao começo da lista.
function corPadraoNova() {
  const usos = Object.fromEntries(CORES.map((cor) => [cor, 0]));
  for (const area of armazenamento.listar('areas')) usos[completarVisual(area).cor] += 1;
  return CORES.reduce((melhor, cor) => (usos[cor] < usos[melhor] ? cor : melhor), CORES[0]);
}

// Cria uma área. Devolve { ok: true, area } ou { ok: false, motivo }, com motivo:
// 'nome-vazio' | 'nome-grande' | 'nome-repetido' | 'visual-invalido'.
// Erro de gravação (armazenamento cheio) continua LANÇANDO erro: a tela mostra "Não consegui guardar".
export async function criarArea({ nome, cor, icone } = {}) {
  const conferido = conferirNome(nome, null);
  if (conferido.motivo) return { ok: false, motivo: conferido.motivo };
  // Valor fora da lista é recusado (não "consertado"); ausente recebe o padrão.
  if ((cor !== undefined && !corValida(cor)) || (icone !== undefined && !iconeValido(icone))) {
    return { ok: false, motivo: 'visual-invalido' };
  }
  const area = armazenamento.criar('areas', {
    nome: conferido.nome,
    cor: cor === undefined ? corPadraoNova() : cor,
    icone: icone === undefined ? ICONES[0] : icone,
  });
  return { ok: true, area };
}

// Renomeia e/ou troca cor e ícone. Mesmos resultados da criarArea, mais 'nao-encontrada'.
// Cor e ícone que não vierem ficam como estão (já resolvidos, para áreas antigas passarem
// a ter os dois campos gravados na primeira edição).
export async function atualizarArea(id, { nome, cor, icone } = {}) {
  const atual = armazenamento.listar('areas').find((a) => a.id === id);
  if (!atual) return { ok: false, motivo: 'nao-encontrada' };
  const conferido = conferirNome(nome, id);
  if (conferido.motivo) return { ok: false, motivo: conferido.motivo };
  if ((cor !== undefined && !corValida(cor)) || (icone !== undefined && !iconeValido(icone))) {
    return { ok: false, motivo: 'visual-invalido' };
  }
  const visual = completarVisual(atual);
  const area = armazenamento.atualizar('areas', id, {
    nome: conferido.nome,
    cor: cor === undefined ? visual.cor : cor,
    icone: icone === undefined ? visual.icone : icone,
  });
  return area ? { ok: true, area } : { ok: false, motivo: 'nao-encontrada' };
}

// Quantas tarefas e rotinas usam a área (as já feitas também contam).
export async function contarUsoDaArea(id) {
  const daArea = (item) => item.areaId === id;
  return {
    tarefas: armazenamento.listar('tarefas').filter(daArea).length,
    rotinas: armazenamento.listar('rotinas').filter(daArea).length,
  };
}

// Remove a área, TUDO OU NADA (D24, D41). "itens" diz o que fazer com as tarefas e rotinas dela:
//   'manter' -> ficam sem área ("Sem área");  'apagar' -> são apagadas junto.
// Área sem tarefas nem rotinas: "itens" é ignorado. Devolve { ok: true, tarefas, rotinas }
// (quantas ficaram sem área, ou quantas foram apagadas) ou { ok: false, motivo }.
export async function removerArea(id, { itens } = {}) {
  if (!armazenamento.listar('areas').some((a) => a.id === id)) return { ok: false, motivo: 'nao-encontrada' };
  const uso = await contarUsoDaArea(id);
  const temItens = uso.tarefas + uso.rotinas > 0;
  if (temItens && itens !== 'manter' && itens !== 'apagar') return { ok: false, motivo: 'opcao-invalida' };
  const resultado = armazenamento.removerAreaComItens(id, itens === 'apagar');
  if (!resultado) return { ok: false, motivo: 'nao-encontrada' };
  return { ok: true, tarefas: resultado.tarefas, rotinas: resultado.rotinas };
}

// Remoção simples (sem cuidar de tarefas). As telas NÃO usam: usam removerArea.
export async function apagarArea(id) { return armazenamento.apagar('areas', id); }

// ---- Cópia dos dados (D33) ----
// Junta tudo o que o app guarda (áreas, tarefas e rotinas) num objeto só, pronto para virar arquivo.
// Lê SEMPRE pelas funções acima, nunca direto do localStorage. Não inclui terapia nem o backup
// de dados corrompidos. "exportadoEm" usa o relógio do aparelho, como o resto do app.
export async function montarCopia() {
  return {
    versao: armazenamento.VERSAO,
    exportadoEm: agoraLocal(),
    areas: await listarAreas(),
    tarefas: await listarTarefas(),
    rotinas: await listarRotinas(),
  };
}

// ---- Restaurar cópia (D34): dois passos, para a tela poder pedir confirmação no meio ----
// Passo 1: só CONFERE o texto do arquivo. Não grava nada e nunca lança erro.
// Devolve { ok: true, dados, resumo } ou { ok: false, motivo, erro } (veja validar-copia.js).
// É async de propósito, como as outras funções daqui: na E3 (nuvem) a assinatura não muda.
export async function conferirCopia(texto) {
  return conferirTexto(texto);
}

// Passo 2: grava os dados conferidos, SUBSTITUINDO tudo (não mescla). Tudo ou nada.
// Só aceita o objeto que o passo 1 devolveu. Devolve { ok: true } ou { ok: false, erro }.
export async function restaurarCopia(dadosConferidos) {
  if (!foiConferido(dadosConferidos)) {
    return { ok: false, erro: 'Cópia não conferida.' };
  }
  try {
    armazenamento.substituirTudo(dadosConferidos);
    return { ok: true };
  } catch (_) {
    return { ok: false, erro: 'Não foi possível guardar a cópia; nada foi alterado.' };
  }
}
