// Testes do bloqueio por tempo (E2-F2-H2, parte 2, D43), sem tela: 1 min fora, 10 min parada,
// voltar antes, app congelado, relógio para trás. Os tempos vêm das constantes do app.
import test from 'node:test';
import assert from 'node:assert/strict';
import { criarBloqueioTempo, TEMPO_FORA_MS, TEMPO_PARADA_MS } from '../app/js/terapia/bloqueio-tempo.js';
import { criarRelogioFalso } from './auxiliar-tempo.js';

function novo() {
  const rel = criarRelogioFalso();
  const eventos = [];
  const b = criarBloqueioTempo({ agora: rel.agora, agendar: rel.agendar, cancelar: rel.cancelar, aoVencer: () => eventos.push('trancou') });
  b.iniciar();
  return { b, rel, eventos };
}

test('os tempos são os da decisão D43 (1 min fora, 10 min parada)', () => {
  assert.equal(TEMPO_FORA_MS, 60 * 1000);
  assert.equal(TEMPO_PARADA_MS, 10 * 60 * 1000);
});

test('parada: um instante antes do limite não tranca; no limite tranca', () => {
  const { rel, eventos } = novo();
  rel.passar(TEMPO_PARADA_MS - 1);
  assert.deepEqual(eventos, []);
  rel.passar(1);
  assert.deepEqual(eventos, ['trancou']);
});

test('um toque reinicia a contagem da parada', () => {
  const { b, rel, eventos } = novo();
  rel.passar(TEMPO_PARADA_MS - 1000);
  b.tocou();
  rel.passar(TEMPO_PARADA_MS - 1000);
  assert.deepEqual(eventos, []); // quase 20 min no total, mas com toque no meio
  rel.passar(1000);
  assert.deepEqual(eventos, ['trancou']);
});

test('fora: voltar antes de 1 min mantém aberta e reinicia a parada', () => {
  const { b, rel, eventos } = novo();
  rel.passar(5 * 60 * 1000);
  b.saiu();
  rel.passar(TEMPO_FORA_MS - 1);
  assert.equal(b.voltou(), false);
  assert.deepEqual(eventos, []);
  // A parada recomeçou do zero ao voltar: 9 min depois ainda está aberta, 10 tranca.
  rel.passar(TEMPO_PARADA_MS - 1);
  assert.deepEqual(eventos, []);
  rel.passar(1);
  assert.deepEqual(eventos, ['trancou']);
});

test('fora: com 1 min o cronômetro tranca mesmo sem ninguém voltar', () => {
  const { b, rel, eventos } = novo();
  b.saiu();
  rel.passar(TEMPO_FORA_MS - 1);
  assert.deepEqual(eventos, []);
  rel.passar(1);
  assert.deepEqual(eventos, ['trancou']);
});

test('fora: voltar com 1 min ou mais manda trancar (cronômetro atrasado ou app congelado)', () => {
  const { b, rel, eventos } = novo();
  b.saiu();
  rel.pular(TEMPO_FORA_MS); // a hora andou, mas nenhum cronômetro tocou (app congelado)
  assert.equal(b.voltou(), true);
  assert.equal(b.estaAtivo(), false);
  assert.equal(rel.pendentes(), 0); // não sobra cronômetro vivo
  assert.deepEqual(eventos, []); // quem chamou voltou() é quem tranca
});

test('toque enquanto está fora não conta e não tira do estado "fora"', () => {
  const { b, rel, eventos } = novo();
  b.saiu();
  rel.passar(TEMPO_FORA_MS - 1000);
  b.tocou();
  rel.passar(1000);
  assert.deepEqual(eventos, ['trancou']);
});

test('relógio para trás tranca: ao voltar, no toque e no cronômetro', () => {
  // ao voltar
  let x = novo();
  x.rel.passar(1000);
  x.b.saiu();
  x.rel.pular(-60 * 60 * 1000);
  assert.equal(x.b.voltou(), true);
  // no toque (sem ter saído)
  x = novo();
  x.rel.passar(1000);
  x.b.tocou();
  x.rel.pular(-5000);
  x.b.tocou();
  assert.deepEqual(x.eventos, ['trancou']);
  // no cronômetro: a hora voltou muito e o cronômetro dispara antes de a hora "alcançar"
  x = novo();
  x.rel.passar(1000);
  x.b.tocou();
  x.rel.pular(-TEMPO_PARADA_MS * 3);
  x.rel.passar(TEMPO_PARADA_MS);
  assert.deepEqual(x.eventos, ['trancou']);
});

test('app congelado com a hora pulando: o próximo toque tranca em vez de contar', () => {
  const { b, rel, eventos } = novo();
  rel.pular(TEMPO_PARADA_MS + 5000);
  b.tocou();
  assert.deepEqual(eventos, ['trancou']);
});

test('parar() limpa o cronômetro; depois nada dispara e tocar não faz nada', () => {
  const { b, rel, eventos } = novo();
  b.parar();
  assert.equal(rel.pendentes(), 0);
  rel.passar(TEMPO_PARADA_MS * 5);
  b.tocou();
  assert.deepEqual(eventos, []);
});

test('avisa uma vez só, e o cronômetro some depois de vencer', () => {
  const { b, rel, eventos } = novo();
  rel.passar(TEMPO_PARADA_MS);
  rel.passar(TEMPO_PARADA_MS * 3);
  b.tocou();
  b.saiu();
  assert.deepEqual(eventos, ['trancou']);
  assert.equal(rel.pendentes(), 0);
});
