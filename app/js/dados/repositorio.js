// A ÚNICA porta de entrada dos dados. As telas só importam este arquivo.
// Todas as funções são assíncronas (async) de propósito: hoje os dados vêm do
// localStorage, mas na etapa 3 virão da nuvem, que demora. Assim as telas
// já nascem prontas, e só o armazenamento é trocado.

import * as armazenamento from './armazenamento-local.js';

// ---- Tarefas ----
export async function listarTarefas() { return armazenamento.listar('tarefas'); }
export async function criarTarefa(tarefa) { return armazenamento.criar('tarefas', tarefa); }
export async function atualizarTarefa(id, mudancas) { return armazenamento.atualizar('tarefas', id, mudancas); }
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
