// Testes da E1-F1-H9: mensagem do bloco Hoje quando não há pendentes.
// mensagemHojeVazio é pura (sem DOM). Ela recebe quantas tarefas aparecem em "Feitas hoje".
// A contagem em si (feitasHoje) não é exportada; o que ela conta (só feitas com feitaEm de hoje,
// não as feitas em outro dia nem as antigas sem feitaEm) foi conferido à mão no Chrome
// (390, 360 e 768 px) e a regra de "feitaEm" já tem teste em datas.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso } from './auxiliar.js';

// O dia.js usa document e localStorage ao ser carregado/usado; só precisamos que importe sem erro.
globalThis.document = { createElement: () => ({}), createElementNS: () => ({}) };
instalarLocalStorageFalso();
const { mensagemHojeVazio } = await import('../app/js/telas/dia.js');

test('com tarefas feitas hoje: "Tudo feito por hoje."', () => {
  assert.equal(mensagemHojeVazio(1), 'Tudo feito por hoje.');
  assert.equal(mensagemHojeVazio(25), 'Tudo feito por hoje.');
});

test('sem nenhuma feita hoje: continua "Nada para hoje."', () => {
  assert.equal(mensagemHojeVazio(0), 'Nada para hoje.');
});

test('valores estranhos não quebram e caem em "Nada para hoje."', () => {
  assert.equal(mensagemHojeVazio(undefined), 'Nada para hoje.');
  assert.equal(mensagemHojeVazio(-1), 'Nada para hoje.');
});
