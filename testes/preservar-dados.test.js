// O que está guardado no aparelho não pode ser perdido (D91):
//  1) dados corrompidos cujo backup não coube no armazenamento;
//  2) dados escritos por uma versão mais nova do app.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso, CHAVE, BACKUP } from './auxiliar.js';

const falso = instalarLocalStorageFalso(); // antes de importar o app
const repo = await import('../app/js/dados/repositorio.js');
const gravarNormal = falso.setItem;

beforeEach(() => {
  falso.clear();
  falso.setItem = gravarNormal;
});

// Simula o armazenamento quase cheio: o backup não cabe, mas uma gravação pequena
// por cima do original ainda caberia (é o caso em que os dados se perderiam).
function semEspacoParaBackup() {
  falso.setItem = (chave, valor) => {
    if (chave === BACKUP) throw new Error('armazenamento cheio');
    gravarNormal(chave, valor);
  };
}

// Faz uma de cada operação que grava. Nenhuma pode mudar o que está guardado.
async function tentarTodasAsGravacoes(original) {
  await repo.listarAreas();
  await repo.listarTarefas();
  await assert.rejects(repo.criarTarefa({ titulo: 'Nova', data: '2026-12-30', feita: false }));
  await assert.rejects(repo.criarRotina({ titulo: 'Nova' }));
  await assert.rejects(repo.criarArea({ nome: 'estudos' }));
  assert.equal(await repo.atualizarTarefa('t1', { titulo: 'x' }), null);
  assert.equal(await repo.apagarTarefa('t1'), false);
  assert.equal(falso.getItem(CHAVE), original);
}

async function copiaConferida() {
  const r = await repo.conferirCopia(JSON.stringify({
    versao: 1,
    areas: [{ id: 'a1', nome: 'estudos' }],
    tarefas: [{ id: 't1', titulo: 'Da cópia', data: '2026-12-30', areaId: 'a1', feita: false }],
    rotinas: [],
  }));
  assert.equal(r.ok, true);
  return r.dados;
}

test('corrompido e sem espaço para o backup: o original fica intacto', async () => {
  const original = '{"versao":1,"tarefas":[{"titulo":"importante"';
  falso.setItem(CHAVE, original);
  semEspacoParaBackup();
  await tentarTodasAsGravacoes(original);
  assert.equal(falso.getItem(BACKUP), null);
});

test('quando o espaço volta, o backup é feito e o app recomeça', async () => {
  const original = '{quebrado';
  falso.setItem(CHAVE, original);
  semEspacoParaBackup();
  await repo.listarTarefas();
  falso.setItem = gravarNormal;
  await repo.criarTarefa({ titulo: 'Nova', data: '2026-12-30', feita: false });
  assert.equal(falso.getItem(BACKUP), original);
  assert.equal(JSON.parse(falso.getItem(CHAVE)).tarefas.length, 1);
});

test('versão mais nova: nada é gravado, nem nas operações seguintes', async () => {
  // Uma vez com o mesmo formato de hoje e outra com formato diferente.
  for (const futuro of [
    { versao: 2, areas: [], tarefas: [{ id: 't1', titulo: 'do futuro' }], rotinas: [] },
    { versao: 3, itens: {} },
  ]) {
    falso.clear();
    const original = JSON.stringify(futuro);
    falso.setItem(CHAVE, original);
    await tentarTodasAsGravacoes(original);
    assert.equal(falso.getItem(BACKUP), null);
  }
});

test('versão mais nova: restaurar uma cópia também não passa por cima', async () => {
  const original = JSON.stringify({ versao: 2, areas: [], tarefas: [], rotinas: [] });
  falso.setItem(CHAVE, original);
  const r = await repo.restaurarCopia(await copiaConferida());
  assert.equal(r.ok, false);
  assert.equal(falso.getItem(CHAVE), original);
});

test('leitura do armazenamento falha: nada é gravado por cima', async () => {
  const original = JSON.stringify({ versao: 1, areas: [], tarefas: [], rotinas: [] });
  falso.setItem(CHAVE, original);
  const lerNormal = falso.getItem;
  falso.getItem = () => { throw new Error('bloqueado'); };
  await assert.rejects(repo.criarTarefa({ titulo: 'Nova', data: '2026-12-30', feita: false }));
  falso.getItem = lerNormal;
  assert.equal(falso.getItem(CHAVE), original);
});

test('sem espaço para o backup: restaurar uma cópia continua permitido (D91)', async () => {
  falso.setItem(CHAVE, '{quebrado');
  semEspacoParaBackup();
  const r = await repo.restaurarCopia(await copiaConferida());
  assert.equal(r.ok, true);
  assert.equal(JSON.parse(falso.getItem(CHAVE)).tarefas[0].titulo, 'Da cópia');
});
