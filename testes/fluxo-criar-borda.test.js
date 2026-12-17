// Casos de borda do fluxo "Criar o PIN da terapia" (E2-F2-H1), sem tela.
// Complementam fluxo-criar.test.js e pin-regras.test.js (QA).
import test from 'node:test';
import assert from 'node:assert/strict';
import { criarFluxo } from '../app/js/terapia/fluxo-criar.js';
import { validarPin, pinEhObvio } from '../app/js/terapia/pin-regras.js';
import { gerarCodigo, ALFABETO, TAMANHO_CODIGO, normalizarCodigo } from '../app/js/terapia/recuperacao.js';

const PIN = '482916';
const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXY2';

function montar(criarCofre) {
  const chamadas = [];
  const f = criarFluxo({
    criarCofre: async (a) => { chamadas.push(a); return criarCofre ? criarCofre(a) : undefined; },
    gerarCodigo: () => CODIGO,
  });
  return { f, chamadas };
}
function ateConferir(f) {
  f.iniciar(); f.continuar(); f.enviarPin(PIN); f.enviarConfirmacao(PIN); f.anotei();
}

test('PIN: bordas de sequência e repetição (inclusive a volta do 9 para o 0) e falsos positivos', () => {
  for (const p of ['567890', '678901', '901234', '109876', '098765', '454545', '789789', '445566', '665544', '000000']) {
    assert.equal(pinEhObvio(p), true, p);
  }
  // PINs comuns de uso normal não podem ser recusados à toa
  for (const p of ['123457', '100001', '482916', '121213', '135791', '908172']) {
    assert.equal(validarPin(p).ok, true, p);
  }
  // não aceita entrada que não seja texto de 6 dígitos, nem espaço escondido
  for (const x of [undefined, null, 123456, ['1', '2'], {}, ' 482916', '482916 ', '48\n916', '4829１６']) {
    assert.equal(validarPin(x).ok, false, String(x));
  }
});

test('enviarPin e enviarConfirmacao ignoram entrada que não é texto', () => {
  const { f } = montar();
  f.iniciar(); f.continuar();
  assert.equal(f.enviarPin(482916).ok, false);
  assert.equal(f.obterPasso(), 'pin');
  f.enviarPin(PIN);
  assert.equal(f.enviarConfirmacao(482916).ok, false);
  assert.equal(f.enviarConfirmacao(null).ok, false);
  assert.equal(f.obterPasso(), 'confirmar');
});

test('código: 24 letras do alfabeto, diferente a cada geração; normalização aceita espaços, hífens e minúsculas', () => {
  const vistos = new Set();
  for (let i = 0; i < 50; i++) {
    const c = gerarCodigo();
    assert.equal(c.length, TAMANHO_CODIGO);
    for (const l of c) assert.ok(ALFABETO.includes(l));
    vistos.add(c);
  }
  assert.equal(vistos.size, 50);
  assert.equal(normalizarCodigo(' abcd-efgh \n jkln '), 'ABCDEFGHJKLN');
});

test('cancelar em cada um dos 5 passos zera tudo e o recomeço pede PIN e código novos', async () => {
  for (const alvo of ['explicacao', 'pin', 'confirmar', 'codigo', 'conferir']) {
    const { f, chamadas } = montar();
    f.iniciar();
    if (alvo !== 'explicacao') f.continuar();
    if (['confirmar', 'codigo', 'conferir'].includes(alvo)) f.enviarPin(PIN);
    if (['codigo', 'conferir'].includes(alvo)) f.enviarConfirmacao(PIN);
    if (alvo === 'conferir') f.anotei();
    f.cancelar();
    assert.equal(f.estaAtivo(), false, alvo);
    // o PIN antigo não pode ter sobrado: depois de recomeçar, confirmar sem digitar PIN não funciona
    f.iniciar(); f.continuar();
    assert.equal(f.enviarConfirmacao(PIN).motivo, 'passo-errado', alvo);
    assert.equal(f.obterCodigo(), null, alvo);
    assert.equal(chamadas.length, 0, alvo);
  }
});

test('cancelar na tela da falha descarta o PIN e o código sem chamar o cofre de novo', async () => {
  const { f, chamadas } = montar(() => { throw new Error('boom'); });
  ateConferir(f);
  assert.equal((await f.conferirCodigo(CODIGO)).motivo, 'falha');
  f.cancelar();
  assert.equal(f.obterPasso(), 'inicio');
  assert.equal((await f.tentarDeNovo()).motivo, 'passo-errado');
  assert.equal(chamadas.length, 1);
});

test('toque duplo em "Confirmar código" não chama o cofre duas vezes', async () => {
  let libera;
  const espera = new Promise((r) => { libera = r; });
  const { f, chamadas } = montar(() => espera);
  ateConferir(f);
  const a = f.conferirCodigo(CODIGO);
  assert.equal(f.obterPasso(), 'criando');
  assert.equal((await f.conferirCodigo(CODIGO)).motivo, 'passo-errado');
  assert.equal((await f.tentarDeNovo()).motivo, 'passo-errado');
  libera();
  assert.equal((await a).ok, true);
  assert.equal(chamadas.length, 1);
  assert.equal(f.obterPasso(), 'pronto');
});

test('cancelar durante a criação não deixa o fluxo "pronto" e não volta a mostrar o código', async () => {
  let libera;
  const espera = new Promise((r) => { libera = r; });
  const { f } = montar(() => espera);
  ateConferir(f);
  const a = f.conferirCodigo(CODIGO);
  f.cancelar();
  libera();
  await a;
  assert.equal(f.obterPasso(), 'inicio');
  assert.equal(f.obterCodigo(), null);
});

test('erro inesperado (inclusive TypeError) vira só a mensagem fixa, sem vazar o erro', async () => {
  const { f } = montar(() => { throw new TypeError('PIN 482916 detalhe'); });
  ateConferir(f);
  const r = await f.conferirCodigo(CODIGO);
  assert.deepEqual(r, { ok: false, motivo: 'falha' });
  assert.ok(!JSON.stringify(r).includes('482916'));
});

test('código errado nunca revela qual caractere errou e só deixa criar com o código inteiro', async () => {
  const { f, chamadas } = montar();
  ateConferir(f);
  for (const t of ['', 'x', CODIGO.slice(0, 23), CODIGO + 'A', CODIGO.replace('A', 'B'), '0'.repeat(24)]) {
    assert.deepEqual(await f.conferirCodigo(t), { ok: false, motivo: 'codigo-errado' }, t);
  }
  assert.equal(chamadas.length, 0);
  assert.equal((await f.conferirCodigo(CODIGO.toLowerCase())).ok, true);
});

test('recomeçar a partir da tela de digitar o código gera código novo e não grava nada', async () => {
  let n = 0;
  const chamadas = [];
  const f = criarFluxo({
    criarCofre: async (a) => { chamadas.push(a); },
    gerarCodigo: () => 'ABCDEFGHJKLMNPQRSTUVWX' + (n++ ? 'Y3' : 'Y2'),
  });
  ateConferir(f);
  f.recomecar();
  assert.equal(f.obterPasso(), 'codigo');
  assert.equal(f.obterCodigo().slice(-2), 'Y3');
  assert.equal(chamadas.length, 0);
});
