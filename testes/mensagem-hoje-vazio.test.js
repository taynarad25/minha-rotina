// Testes da E1-F1-H9 + E1-F4-H1: mensagem do bloco Hoje e contador do dia.
// Tudo vem de funções puras (app/js/dados/progresso.js), sem DOM.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contarProgressoHoje, textoContadorHoje, mensagemHojeVazio } from '../app/js/dados/progresso.js';

const H = '2026-12-16';
const feitaHoje = (data = H) => ({ data, feita: true, feitaEm: `${H}T09:30:00` });
const pend = (data = H) => ({ data, feita: false });

test('mensagem: só "Tudo feito" com Y > 0 e X = Y', () => {
  assert.equal(mensagemHojeVazio({ feitas: 1, total: 1 }), 'Tudo feito por hoje.');
  assert.equal(mensagemHojeVazio({ feitas: 25, total: 25 }), 'Tudo feito por hoje.');
  assert.equal(mensagemHojeVazio({ feitas: 0, total: 0 }), 'Nada para hoje.');
  assert.equal(mensagemHojeVazio({ feitas: 1, total: 2 }), 'Nada para hoje.');
});

test('hoje feita hoje e hoje pendente contam', () => {
  assert.deepEqual(contarProgressoHoje([feitaHoje(), feitaHoje(), pend(), pend(), pend()], H), { feitas: 2, total: 5 });
});

test('atrasada (pendente e feita hoje) fica fora', () => {
  const r = contarProgressoHoje([pend('2026-12-10'), feitaHoje('2026-12-10'), pend()], H);
  assert.deepEqual(r, { feitas: 0, total: 1 });
});

test('amanhã e outro dia feitos hoje não mudam o contador', () => {
  const r = contarProgressoHoje([feitaHoje('2026-12-17'), feitaHoje('2026-12-30'), pend()], H);
  assert.deepEqual(r, { feitas: 0, total: 1 });
});

test('sem feitaEm ou feita antes de hoje: fora de X e de Y', () => {
  const r = contarProgressoHoje([
    { data: H, feita: true },
    { data: H, feita: true, feitaEm: '2026-12-15T10:00:00' },
  ], H);
  assert.deepEqual(r, { feitas: 0, total: 0 });
});

test('Y = 0: sem contador e "Nada para hoje." mesmo com feita de outro dia', () => {
  const p = contarProgressoHoje([feitaHoje('2026-12-17')], H);
  assert.equal(textoContadorHoje(p), null);
  assert.equal(mensagemHojeVazio(p), 'Nada para hoje.');
  assert.equal(textoContadorHoje(contarProgressoHoje([], H)), null);
});

test('marcar e desmarcar: X sobe e desce, Y não muda', () => {
  const t = pend();
  const antes = contarProgressoHoje([t, pend()], H);
  const marcada = contarProgressoHoje([{ ...t, feita: true, feitaEm: `${H}T10:00:00` }, pend()], H);
  assert.deepEqual(antes, { feitas: 0, total: 2 });
  assert.deepEqual(marcada, { feitas: 1, total: 2 });
});

test('texto: singular só com Y = 1', () => {
  assert.equal(textoContadorHoje({ feitas: 1, total: 1 }), '1 de 1 feita hoje');
  assert.equal(textoContadorHoje({ feitas: 1, total: 3 }), '1 de 3 feitas hoje');
  assert.equal(textoContadorHoje({ feitas: 0, total: 3 }), '0 de 3 feitas hoje');
  assert.equal(textoContadorHoje({ feitas: 2, total: 5 }), '2 de 5 feitas hoje');
});

test('"Tudo feito" e contador "N de N" concordam', () => {
  const p = contarProgressoHoje([feitaHoje(), feitaHoje()], H);
  assert.equal(textoContadorHoje(p), '2 de 2 feitas hoje');
  assert.equal(mensagemHojeVazio(p), 'Tudo feito por hoje.');
});
