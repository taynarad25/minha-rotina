// Testes da lógica do convite para instalar o app (E1-F4-H2, D37).
// Só a lógica pura: quando mostrar, iPhone, lembrar o "Agora não". O desenho da faixa é conferido à mão.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso, CHAVE } from './auxiliar.js';
import { decidirConvite, ehIphoneSafari, lerDispensado, gravarDispensado, CHAVE_DISPENSADO } from '../app/js/instalar-convite.js';

const falso = instalarLocalStorageFalso();
beforeEach(() => { falso.clear(); falso.falharAoGravar = false; });

const base = { jaInstalado: false, ehIphone: false, temEventoDeInstalar: false, dispensado: false };

test('com o evento de instalar, mostra o convite com botão', () => {
  assert.equal(decidirConvite({ ...base, temEventoDeInstalar: true }), 'instalar');
});
test('sem evento e fora do iPhone, não mostra nada', () => {
  assert.equal(decidirConvite(base), 'nenhum');
});
test('no iPhone mostra a dica (e o evento, se houver, vale mais)', () => {
  assert.equal(decidirConvite({ ...base, ehIphone: true }), 'dica-iphone');
  assert.equal(decidirConvite({ ...base, ehIphone: true, temEventoDeInstalar: true }), 'instalar');
});
test('app já instalado (standalone) nunca mostra', () => {
  assert.equal(decidirConvite({ ...base, jaInstalado: true, temEventoDeInstalar: true }), 'nenhum');
  assert.equal(decidirConvite({ ...base, jaInstalado: true, ehIphone: true }), 'nenhum');
});
test('dispensado nunca mostra', () => {
  assert.equal(decidirConvite({ ...base, dispensado: true, temEventoDeInstalar: true }), 'nenhum');
  assert.equal(decidirConvite({ ...base, dispensado: true, ehIphone: true }), 'nenhum');
});

test('reconhece iPhone, iPad e iPad que se diz Mac; Mac comum e Android não', () => {
  assert.equal(ehIphoneSafari('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', 5), true);
  assert.equal(ehIphoneSafari('Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X)', 5), true);
  assert.equal(ehIphoneSafari('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5), true);
  assert.equal(ehIphoneSafari('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0), false);
  assert.equal(ehIphoneSafari('Mozilla/5.0 (Linux; Android 14; SM-S911B) Chrome/120', 5), false);
  assert.equal(ehIphoneSafari(undefined), false);
});

test('"Agora não" é lembrado, numa chave fora dos dados do app', () => {
  assert.equal(lerDispensado(falso), false);
  assert.equal(gravarDispensado(falso), true);
  assert.equal(lerDispensado(falso), true);
  assert.equal(falso.memoria.get(CHAVE_DISPENSADO), '1');
  assert.notEqual(CHAVE_DISPENSADO, CHAVE);
  assert.equal(falso.memoria.has(CHAVE), false); // não mexeu nos dados do app
});

test('armazenamento quebrado não dá erro: só não lembra', () => {
  falso.falharAoGravar = true;
  assert.equal(gravarDispensado(falso), false);
  const quebrado = { getItem() { throw new Error('bloqueado'); } };
  assert.equal(lerDispensado(quebrado), false);
});
