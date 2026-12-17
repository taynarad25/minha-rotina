// Testes do gerador do codigo de recuperacao (E2-F1-H1, exigencia 10).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALFABETO, TAMANHO_CODIGO, gerarCodigo, formatarCodigo, normalizarCodigo, codigoValido,
} from '../app/js/terapia/recuperacao.js';

test('alfabeto tem exatamente 32 caracteres unicos, sem 0, O, 1 e I', () => {
  assert.equal(ALFABETO.length, 32);
  assert.equal(new Set(ALFABETO).size, 32);
  for (const c of '0O1I') assert.ok(!ALFABETO.includes(c));
});

test('codigo tem 24 caracteres (120 bits) so do alfabeto e e diferente a cada vez', () => {
  assert.equal(TAMANHO_CODIGO, 24);
  const vistos = new Set();
  for (let i = 0; i < 200; i++) {
    const c = gerarCodigo();
    assert.equal(c.length, 24);
    assert.ok(codigoValido(c));
    vistos.add(c);
  }
  assert.equal(vistos.size, 200);
});

test('sem vies: todas as 32 letras aparecem em proporcao parecida', () => {
  const contagem = Object.fromEntries([...ALFABETO].map((c) => [c, 0]));
  const total = 4000 * 24;
  for (let i = 0; i < 4000; i++) for (const c of gerarCodigo()) contagem[c]++;
  const esperado = total / 32; // 3000
  for (const [c, n] of Object.entries(contagem)) {
    // folga larga (cerca de 7 desvios) para o teste nunca falhar por azar
    assert.ok(Math.abs(n - esperado) < 400, `${c}: ${n}`);
  }
});

test('usa getRandomValues com byte & 31 (mapeamento conhecido)', () => {
  const original = crypto.getRandomValues.bind(crypto);
  // bytes 0..23 e depois 224..247 (mesmos 5 ultimos bits, o byte alto nao pode influenciar)
  const cenarios = [
    Uint8Array.from({ length: 24 }, (_, i) => i),
    Uint8Array.from({ length: 24 }, (_, i) => 224 + i),
  ];
  const esperado = [...Array(24).keys()].map((i) => ALFABETO[i]).join('');
  for (const bytes of cenarios) {
    Object.defineProperty(globalThis.crypto, 'getRandomValues', {
      configurable: true, value: (arr) => { arr.set(bytes.subarray(0, arr.length)); return arr; },
    });
    try { assert.equal(gerarCodigo(), esperado); }
    finally { Object.defineProperty(globalThis.crypto, 'getRandomValues', { configurable: true, value: original }); }
  }
});

test('formatar e normalizar: grupos de 4, maiusculas, sem hifens nem espacos', () => {
  const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ'.slice(0, 24);
  const f = formatarCodigo(c);
  assert.equal(f, 'ABCD-EFGH-JKLM-NPQR-STUV-WXYZ');
  assert.equal(normalizarCodigo(f.toLowerCase().replace(/-/g, ' - ')), c);
});

test('codigoValido recusa tamanho errado e letras fora do alfabeto', () => {
  assert.equal(codigoValido('ABC'), false);
  assert.equal(codigoValido('A'.repeat(23) + '0'), false);
  assert.equal(codigoValido('A'.repeat(23) + 'O'), false);
  assert.equal(codigoValido('A'.repeat(25)), false);
  assert.equal(codigoValido(null), false);
  assert.equal(codigoValido('A'.repeat(24)), true);
});
