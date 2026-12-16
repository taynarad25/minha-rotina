// A ÚNICA porta de entrada dos dados. As telas só importam este arquivo.
// Todas as funções são assíncronas (async) de propósito: hoje os dados vêm do
// localStorage, mas na etapa 3 virão da nuvem, que demora. Assim as telas
// já nascem prontas, e só o armazenamento é trocado.

import * as armazenamento from './armazenamento-local.js';
import { agoraLocal, feitaEmValida } from './datas.js';
import { conferirTexto, foiConferido } from './validar-copia.js';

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

// ---- Áreas ----
export async function listarAreas() { return armazenamento.listar('areas'); }
export async function criarArea(area) { return armazenamento.criar('areas', area); }
export async function atualizarArea(id, mudancas) { return armazenamento.atualizar('areas', id, mudancas); }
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
