// Testes da E1-F3-H1 (Ver as tarefas de uma área): a lógica de agrupamento (por-area.js),
// que não usa tela. Só dados inventados.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso } from './auxiliar.js';

instalarLocalStorageFalso(); // antes de importar o app
const { resumoPorArea, tarefasDaArea, textoPendentes, ID_SEM_AREA, LIMITE_FEITAS } =
  await import('../app/js/dados/por-area.js');

const AREAS = [
  { id: 'a1', nome: 'faculdade' },
  { id: 'a2', nome: 'trabalho' },
  { id: 'a3', nome: 'Yoga' },
];
let n = 0;
// Cria uma tarefa de mentira. "extra" sobrescreve campos.
const tarefa = (extra = {}) => ({ id: `t${++n}`, titulo: `Tarefa ${n}`, data: '2026-12-20', feita: false, areaId: 'a1', ...extra });

// ---------- Aba Áreas: contagem e ordem ----------
test('uma linha por área, na ordem de criação, contando só as pendentes', () => {
  const tarefas = [
    tarefa({ areaId: 'a1' }), tarefa({ areaId: 'a1' }), tarefa({ areaId: 'a1', feita: true }),
    tarefa({ areaId: 'a3' }),
  ];
  const r = resumoPorArea(tarefas, AREAS);
  assert.deepEqual(r.map((l) => [l.id, l.pendentes]), [['a1', 2], ['a2', 0], ['a3', 1]]);
});

test('atrasadas contam como pendentes', () => {
  const r = resumoPorArea([tarefa({ data: '2020-01-02' })], AREAS);
  assert.equal(r[0].pendentes, 1);
});

test('"Sem área" só aparece se houver tarefa sem área, e vem por último', () => {
  assert.equal(resumoPorArea([tarefa()], AREAS).some((l) => l.id === ID_SEM_AREA), false);
  assert.equal(resumoPorArea([], AREAS).length, 3);
  const r = resumoPorArea([tarefa({ areaId: null }), tarefa({ areaId: undefined })], AREAS);
  assert.equal(r.at(-1).id, ID_SEM_AREA);
  assert.equal(r.at(-1).area, null);
  assert.equal(r.at(-1).pendentes, 2);
});

test('"Sem área" com só tarefas feitas aparece com 0 pendentes', () => {
  const r = resumoPorArea([tarefa({ areaId: null, feita: true })], AREAS);
  assert.deepEqual([r.at(-1).id, r.at(-1).pendentes], [ID_SEM_AREA, 0]);
});

test('área removida ou sem nome: a tarefa vai para "Sem área" e a área quebrada some da lista', () => {
  const areas = [{ id: 'a1', nome: 'faculdade' }, { id: 'quebrada', nome: '   ' }, { id: 'b', nome: 5 }, null];
  const tarefas = [tarefa({ areaId: 'removida' }), tarefa({ areaId: 'quebrada' }), tarefa({ areaId: 'a1' })];
  const r = resumoPorArea(tarefas, areas);
  assert.deepEqual(r.map((l) => [l.id, l.pendentes]), [['a1', 1], [ID_SEM_AREA, 2]]);
});

test('sem nenhuma área e sem tarefas: lista vazia; só tarefas sem área: só "Sem área"', () => {
  assert.deepEqual(resumoPorArea([], []), []);
  assert.deepEqual(resumoPorArea([tarefa({ areaId: null })], []).map((l) => l.id), [ID_SEM_AREA]);
});

test('ids estranhos (nomes de objeto) não quebram', () => {
  const r = resumoPorArea([tarefa({ areaId: '__proto__' }), tarefa({ areaId: 'constructor' })], AREAS);
  assert.equal(r.at(-1).id, ID_SEM_AREA);
  assert.equal(r.at(-1).pendentes, 2);
});

test('textoPendentes: plural, singular e "Nada pendente" (nunca zero)', () => {
  assert.equal(textoPendentes(3), '3 pendentes');
  assert.equal(textoPendentes(1), '1 pendente');
  assert.equal(textoPendentes(0), 'Nada pendente');
});

// ---------- Tela de uma área ----------
test('só as tarefas da área aparecem', () => {
  const tarefas = [tarefa({ areaId: 'a1' }), tarefa({ areaId: 'a2' }), tarefa({ areaId: null })];
  const r = tarefasDaArea(tarefas, AREAS, 'a1');
  assert.equal(r.pendentes.length, 1);
  assert.equal(r.area.id, 'a1');
});

test('pendentes: atrasadas primeiro, depois da data mais próxima à mais distante; empate = ordem de criação', () => {
  const t1 = tarefa({ data: '2027-03-01' });
  const t2 = tarefa({ data: '2020-05-05' }); // atrasada
  const t3 = tarefa({ data: '2026-12-20' });
  const t4 = tarefa({ data: '2026-12-20' });
  const t5 = tarefa({ data: '2019-01-01' }); // atrasada, a mais antiga
  const r = tarefasDaArea([t1, t2, t3, t4, t5], AREAS, 'a1');
  assert.deepEqual(r.pendentes.map((t) => t.id), [t5.id, t2.id, t3.id, t4.id, t1.id]);
});

test('data inválida vai para o fim das pendentes, sem quebrar', () => {
  const ruim = tarefa({ data: 'xx' });
  const boa = tarefa({ data: '2026-12-20' });
  assert.deepEqual(tarefasDaArea([ruim, boa], AREAS, 'a1').pendentes.map((t) => t.id), [boa.id, ruim.id]);
});

test('feitas ficam separadas das pendentes (pendentes primeiro) e da mais recente para a mais antiga', () => {
  const p = tarefa();
  const f1 = tarefa({ feita: true, feitaEm: '2026-12-10T09:00:00' });
  const f2 = tarefa({ feita: true, feitaEm: '2026-12-15T08:30:00' });
  const f3 = tarefa({ feita: true }); // sem feitaEm: vai para o fim
  const r = tarefasDaArea([f1, f3, p, f2], AREAS, 'a1');
  assert.deepEqual(r.pendentes.map((t) => t.id), [p.id]);
  assert.deepEqual(r.feitas.map((t) => t.id), [f2.id, f1.id, f3.id]);
  assert.equal(r.vazio, null);
});

test('limite de 10 feitas: mostra as 10 mais recentes e avisa que há mais', () => {
  const feitas = [];
  for (let i = 1; i <= 12; i += 1) feitas.push(tarefa({ feita: true, feitaEm: `2026-12-${String(i).padStart(2, '0')}T10:00:00` }));
  const r = tarefasDaArea(feitas, AREAS, 'a1');
  assert.equal(LIMITE_FEITAS, 10);
  assert.equal(r.feitas.length, 10);
  assert.equal(r.feitas[0].feitaEm, '2026-12-12T10:00:00');
  assert.equal(r.feitas[9].feitaEm, '2026-12-03T10:00:00');
  assert.equal(r.haMaisFeitas, true);
});

test('exatamente 10 feitas: sem aviso de "ver todas"', () => {
  const feitas = Array.from({ length: 10 }, () => tarefa({ feita: true }));
  const r = tarefasDaArea(feitas, AREAS, 'a1');
  assert.equal(r.feitas.length, 10);
  assert.equal(r.haMaisFeitas, false);
});

test('estados vazios: sem nenhuma tarefa, só feitas e normal', () => {
  assert.equal(tarefasDaArea([], AREAS, 'a2').vazio, 'nenhuma');
  assert.equal(tarefasDaArea([tarefa({ areaId: 'a1' })], AREAS, 'a2').vazio, 'nenhuma');
  assert.equal(tarefasDaArea([tarefa({ feita: true })], AREAS, 'a1').vazio, 'nada-pendente');
  assert.equal(tarefasDaArea([tarefa()], AREAS, 'a1').vazio, null);
});

test('"Sem área" reúne tarefas sem área, de área removida e de área quebrada', () => {
  const areas = [{ id: 'a1', nome: 'faculdade' }, { id: 'q', nome: '' }];
  const tarefas = [tarefa({ areaId: null }), tarefa({ areaId: 'removida' }), tarefa({ areaId: 'q' }), tarefa({ areaId: 'a1' })];
  const r = tarefasDaArea(tarefas, areas, ID_SEM_AREA);
  assert.equal(r.pendentes.length, 3);
  assert.equal(r.area, null);
});

test('abrir uma área que não existe mais mostra "Sem área" (não quebra)', () => {
  const r = tarefasDaArea([tarefa({ areaId: 'removida' })], AREAS, 'removida');
  assert.equal(r.idArea, ID_SEM_AREA);
  assert.equal(r.pendentes.length, 1);
  assert.equal(tarefasDaArea([], AREAS, undefined).vazio, 'nenhuma');
});

test('não altera a lista original de tarefas', () => {
  const lista = [tarefa({ data: '2027-01-01' }), tarefa({ data: '2026-01-01' })];
  const copia = JSON.stringify(lista);
  tarefasDaArea(lista, AREAS, 'a1');
  resumoPorArea(lista, AREAS);
  assert.equal(JSON.stringify(lista), copia);
});
