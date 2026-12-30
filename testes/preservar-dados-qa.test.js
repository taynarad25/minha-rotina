// Casos extras da D91 (QA): a corrupção comum continua se recuperando e o
// armazenamento cheio ou bloqueado nunca apaga o que já estava guardado.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso, CHAVE, BACKUP } from './auxiliar.js';

const falso = instalarLocalStorageFalso(); // antes de importar o app
const repo = await import('../app/js/dados/repositorio.js');
const gravarNormal = falso.setItem;
const lerNormal = falso.getItem;

beforeEach(() => {
  falso.clear();
  falso.setItem = gravarNormal;
  falso.getItem = lerNormal;
});

test('corrupção comum (com espaço): faz o backup, recomeça e volta a gravar', async () => {
  const casos = [
    '', '{quebrado', 'null', '[]', '"texto"', '7', '{}',
    '{"versao":"2","areas":[],"tarefas":[],"rotinas":[]}', // versão como texto não é "versão nova"
    '{"versao":0,"areas":[],"tarefas":[],"rotinas":[]}',
    '{"versao":1,"areas":[],"tarefas":{},"rotinas":[]}',
  ];
  for (const original of casos) {
    falso.clear();
    falso.setItem(CHAVE, original);
    assert.equal((await repo.listarAreas()).length, 3, original);
    assert.equal(falso.getItem(BACKUP), original);
    await repo.criarTarefa({ titulo: 'Depois', data: '2027-01-01', feita: false });
    assert.equal(JSON.parse(falso.getItem(CHAVE)).tarefas.length, 1, original);
  }
});

test('armazenamento totalmente cheio e dado corrompido: nada se perde', async () => {
  falso.setItem(CHAVE, '{quebrado');
  falso.setItem = () => { throw new Error('armazenamento cheio'); };
  assert.equal((await repo.listarAreas()).length, 3);
  await assert.rejects(repo.criarArea({ nome: 'estudos' }));
  assert.equal(falso.getItem(CHAVE), '{quebrado');
});

test('modo sem gravação: rotinas e áreas também não mudam o que está guardado', async () => {
  const original = JSON.stringify({ versao: 2, areas: [{ id: 'a1', nome: 'x' }], tarefas: [], rotinas: [{ id: 'r1' }] });
  falso.setItem(CHAVE, original);
  assert.equal(await repo.atualizarRotina('r1', { titulo: 'x' }), null);
  assert.equal(await repo.apagarRotina('r1'), false);
  assert.equal((await repo.atualizarArea('a1', { nome: 'y' })).ok, false);
  assert.equal((await repo.removerArea('a1', { itens: 'apagar' })).ok, false);
  assert.equal(falso.getItem(CHAVE), original);
  assert.equal(falso.memoria.size, 1);
});

test('restaurar cópia com a leitura falhando: recusa e não toca no que estava guardado', async () => {
  const r = await repo.conferirCopia(JSON.stringify({ versao: 1, areas: [], tarefas: [], rotinas: [] }));
  falso.setItem(CHAVE, '{"original":true}');
  falso.getItem = () => { throw new Error('bloqueado'); };
  assert.equal((await repo.restaurarCopia(r.dados)).ok, false);
  assert.equal(lerNormal(CHAVE), '{"original":true}');
});
