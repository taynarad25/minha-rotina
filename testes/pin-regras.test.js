// Testes das regras do PIN (E2-F2-H1): recusa de PIN óbvio, tamanho e não numérico.
// Função pura: roda no Node sem DOM.
import test from 'node:test';
import assert from 'node:assert/strict';
import { validarPin, pinEhObvio, somenteDigitos, MENSAGENS_PIN } from '../app/js/terapia/pin-regras.js';

test('PINs óbvios são recusados: repetições, sequências e comuns', () => {
  const obvios = ['000000', '111111', '999999', '123456', '234567', '012345', '654321', '987654', '543210',
    '121212', '123123', '112233', '332211', '890123', '210987', '123321', '696969'];
  for (const p of obvios) {
    assert.equal(pinEhObvio(p), true, p);
    assert.deepEqual(validarPin(p), { ok: false, motivo: 'obvio' }, p);
  }
});

test('PINs normais passam', () => {
  for (const p of ['482916', '730258', '195304', '860142']) {
    assert.deepEqual(validarPin(p), { ok: true }, p);
  }
});

test('tamanho errado e texto que não é número', () => {
  assert.equal(validarPin('').motivo, 'tamanho');
  assert.equal(validarPin('48291').motivo, 'tamanho');
  assert.equal(validarPin('4829161').motivo, 'tamanho');
  assert.equal(validarPin('48a916').motivo, 'nao-numerico');
  assert.equal(validarPin('48 916').motivo, 'nao-numerico');
  assert.equal(validarPin('٤٨٢٩١٦').motivo, 'nao-numerico'); // dígitos de outro alfabeto
  assert.equal(validarPin(null).motivo, 'tamanho');
  assert.equal(validarPin(482916).motivo, 'tamanho'); // número, não texto
});

test('somenteDigitos e mensagens exatas do design', () => {
  assert.equal(somenteDigitos('4 8-2a9'), '4829');
  assert.equal(MENSAGENS_PIN.tamanho, 'O PIN precisa ter 6 números.');
  assert.equal(MENSAGENS_PIN['nao-numerico'], 'Use só números, sem letras nem espaços.');
  assert.equal(MENSAGENS_PIN.diferentes, 'Os dois PINs são diferentes. Tente de novo.');
  assert.match(MENSAGENS_PIN.obvio, /^Esse PIN é fácil de adivinhar/);
});
