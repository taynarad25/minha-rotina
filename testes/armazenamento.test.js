// Testes do armazenamento e do repositório: dados que ficam ao reler, "tudo ou nada"
// quando a gravação falha, tarefas antigas (sem feitaEm) e chaves que não podem ser tocadas.
// Usa o localStorage falso (memória): nada de dados reais, nada vai para a internet.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso } from './auxiliar.js';

const falso = instalarLocalStorageFalso(); // antes de importar o app
const repo = await import('../app/js/dados/repositorio.js');

const CHAVE = 'minhaRotina:dados';
const BACKUP = 'minhaRotina:dados-corrompidos';
const TERAPIA = 'minhaRotina:terapia';

// Antes de cada teste: armazenamento limpo e gravação funcionando.
beforeEach(() => {
  falso.clear();
  falso.falharAoGravar = false;
});

// Uma cópia já conferida, pronta para restaurar.
async function copiaConferida(titulo = 'Tarefa da cópia') {
  const texto = JSON.stringify({
    versao: 1,
    areas: [{ id: 'a1', nome: 'estudos' }],
    tarefas: [{ id: 't1', titulo, data: '2026-12-17', areaId: 'a1', feita: false }],
    rotinas: [],
  });
  const r = await repo.conferirCopia(texto);
  assert.equal(r.ok, true);
  return r.dados;
}

// ---- Dados permanecem ao reler ----
test('primeira execução cria as 3 áreas iniciais', async () => {
  const nomes = (await repo.listarAreas()).map((a) => a.nome);
  assert.deepEqual(nomes, ['faculdade', 'trabalho', 'casa']);
});

test('tarefa criada continua lá ao reler, com id e atualizadaEm', async () => {
  const nova = await repo.criarTarefa({ titulo: 'Estudar', data: '2026-12-17', feita: false });
  assert.ok(nova.id);
  assert.ok(nova.atualizadaEm);
  const lidas = await repo.listarTarefas();
  assert.equal(lidas.length, 1);
  assert.equal(lidas[0].titulo, 'Estudar');
});

test('atualizar muda só o pedido e nunca troca o id; apagar remove', async () => {
  const t = await repo.criarTarefa({ titulo: 'A', data: '2026-12-17', feita: false });
  const novo = await repo.atualizarTarefa(t.id, { titulo: 'B', id: 'outro' });
  assert.equal(novo.titulo, 'B');
  assert.equal(novo.id, t.id);
  assert.equal(await repo.atualizarTarefa('nao-existe', { titulo: 'x' }), null);
  assert.equal(await repo.apagarTarefa(t.id), true);
  assert.equal(await repo.apagarTarefa(t.id), false);
  assert.equal((await repo.listarTarefas()).length, 0);
});

// ---- feitaEm (regra D30) ----
test('marcar feita grava feitaEm; remarcar não muda a hora; desmarcar apaga', async () => {
  const t = await repo.criarTarefa({ titulo: 'A', data: '2026-12-17', feita: false });
  const feita = await repo.atualizarTarefa(t.id, { feita: true });
  assert.match(feita.feitaEm, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/);

  // Se já tem feitaEm, reenviar "feita: true" não mexe nele.
  const guardado = JSON.parse(falso.getItem(CHAVE));
  guardado.tarefas[0].feitaEm = '2026-01-02T03:04:05';
  falso.setItem(CHAVE, JSON.stringify(guardado));
  const de_novo = await repo.atualizarTarefa(t.id, { feita: true });
  assert.equal(de_novo.feitaEm, '2026-01-02T03:04:05');

  // Editar o título não mexe em feitaEm.
  const editada = await repo.atualizarTarefa(t.id, { titulo: 'C' });
  assert.equal(editada.feitaEm, '2026-01-02T03:04:05');

  // Desmarcar apaga (null = sem data de conclusão).
  const desmarcada = await repo.atualizarTarefa(t.id, { feita: false });
  assert.equal(desmarcada.feitaEm, null);
});

test('Desfazer: feitaEm válido enviado ao marcar é reaproveitado; inválido é ignorado', async () => {
  const t = await repo.criarTarefa({ titulo: 'A', data: '2026-12-17', feita: false });
  const a = await repo.atualizarTarefa(t.id, { feita: true, feitaEm: '2026-05-06T07:08:09' });
  assert.equal(a.feitaEm, '2026-05-06T07:08:09');
  await repo.atualizarTarefa(t.id, { feita: false });
  const b = await repo.atualizarTarefa(t.id, { feita: true, feitaEm: '2026-02-31T00:00:00' });
  assert.notEqual(b.feitaEm, '2026-02-31T00:00:00');
  assert.match(b.feitaEm, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/);
});

test('tarefa antiga SEM feitaEm continua sendo lida e pode ser editada', async () => {
  falso.setItem(CHAVE, JSON.stringify({
    versao: 1,
    areas: [],
    tarefas: [{ id: 'velha', titulo: 'Antiga', data: '2026-12-01', feita: true, atualizadaEm: '2026-12-01T10:00:00.000Z' }],
    rotinas: [],
  }));
  const [t] = await repo.listarTarefas();
  assert.equal(t.titulo, 'Antiga');
  assert.equal(t.feitaEm, undefined);
  const editada = await repo.atualizarTarefa('velha', { titulo: 'Antiga editada' });
  assert.equal(editada.titulo, 'Antiga editada');
  // A cópia também aceita a tarefa sem feitaEm.
  const copia = await repo.montarCopia();
  assert.equal((await repo.conferirCopia(JSON.stringify(copia))).ok, true);
});

// ---- Dados corrompidos ----
test('JSON quebrado: guarda o texto no backup e recomeça com as áreas iniciais', async () => {
  const silencio = console.error; console.error = () => {}; // o app avisa no console; aqui é esperado
  try {
    falso.setItem(CHAVE, '{quebrado');
    assert.equal((await repo.listarAreas()).length, 3);
    assert.equal(falso.getItem(BACKUP), '{quebrado');
  } finally { console.error = silencio; }
});

test('itens inválidos dentro das listas são descartados na leitura', async () => {
  falso.setItem(CHAVE, JSON.stringify({
    versao: 1, areas: [], rotinas: [],
    tarefas: [null, 5, 'x', [], { id: 'ok', titulo: 'Boa', data: '2026-12-17' }],
  }));
  const tarefas = await repo.listarTarefas();
  assert.equal(tarefas.length, 1);
  assert.equal(tarefas[0].id, 'ok');
});

// ---- Tudo ou nada ao restaurar ----
test('restaurar substitui tudo (não mescla)', async () => {
  await repo.criarTarefa({ titulo: 'Será substituída', data: '2026-12-17', feita: false });
  assert.equal((await repo.restaurarCopia(await copiaConferida())).ok, true);
  const tarefas = await repo.listarTarefas();
  assert.deepEqual(tarefas.map((t) => t.titulo), ['Tarefa da cópia']);
  assert.deepEqual((await repo.listarAreas()).map((a) => a.nome), ['estudos']);
});

test('tudo ou nada: se gravar falha, os dados antigos ficam intactos', async () => {
  await repo.criarTarefa({ titulo: 'Antiga', data: '2026-12-17', feita: false });
  falso.setItem(BACKUP, 'BACKUP FICTICIO');
  falso.setItem(TERAPIA, 'TERAPIA FICTICIA');
  const antes = falso.getItem(CHAVE);
  const dados = await copiaConferida();

  falso.falharAoGravar = true; // simula armazenamento cheio
  const r = await repo.restaurarCopia(dados);
  falso.falharAoGravar = false;

  assert.equal(r.ok, false);
  assert.equal(typeof r.erro, 'string');
  assert.equal(falso.getItem(CHAVE), antes);                 // dados antigos intactos
  assert.equal(falso.getItem(BACKUP), 'BACKUP FICTICIO');
  assert.equal(falso.getItem(TERAPIA), 'TERAPIA FICTICIA');
  assert.equal((await repo.listarTarefas())[0].titulo, 'Antiga');
});

test('tudo ou nada: falha ao restaurar sem nada gravado antes não deixa lixo', async () => {
  const dados = await copiaConferida();
  falso.clear(); // nada gravado ainda
  falso.falharAoGravar = true;
  const r = await repo.restaurarCopia(dados);
  falso.falharAoGravar = false;
  assert.equal(r.ok, false);
  assert.equal(falso.getItem(CHAVE), null);
});

test('restaurar com sucesso não toca no backup nem na terapia', async () => {
  falso.setItem(BACKUP, 'BACKUP FICTICIO');
  falso.setItem(TERAPIA, 'TERAPIA FICTICIA');
  assert.equal((await repo.restaurarCopia(await copiaConferida())).ok, true);
  assert.equal(falso.getItem(BACKUP), 'BACKUP FICTICIO');
  assert.equal(falso.getItem(TERAPIA), 'TERAPIA FICTICIA');
});

test('criar tarefa com armazenamento cheio dá erro e não muda o que já existia', async () => {
  await repo.criarTarefa({ titulo: 'Existente', data: '2026-12-17', feita: false });
  const antes = falso.getItem(CHAVE);
  falso.falharAoGravar = true;
  await assert.rejects(() => repo.criarTarefa({ titulo: 'Nova', data: '2026-12-17', feita: false }));
  falso.falharAoGravar = false;
  assert.equal(falso.getItem(CHAVE), antes);
});

test('terapia e backup não são tocados por criar, editar e apagar tarefas', async () => {
  falso.setItem(BACKUP, 'BACKUP FICTICIO');
  falso.setItem(TERAPIA, 'TERAPIA FICTICIA');
  const t = await repo.criarTarefa({ titulo: 'A', data: '2026-12-17', feita: false });
  await repo.atualizarTarefa(t.id, { feita: true });
  await repo.apagarTarefa(t.id);
  assert.equal(falso.getItem(BACKUP), 'BACKUP FICTICIO');
  assert.equal(falso.getItem(TERAPIA), 'TERAPIA FICTICIA');
});
