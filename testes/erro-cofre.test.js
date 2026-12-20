// A pergunta "esse erro do cofre é PIN/código errado?" (E2-F2-H4): função única, usada por todos os fluxos.
// O freio só pode contar 'segredo-errado'; cofre quebrado, armazenamento cheio e TypeError NÃO contam.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso } from './auxiliar.js';

const falso = instalarLocalStorageFalso();
const cofre = await import('../app/js/terapia/cofre.js');
const { ehSegredoErrado } = await import('../app/js/terapia/erro-cofre.js');
const { criarFreio, CHAVE_FREIO } = await import('../app/js/terapia/freio.js');
const { criarEntrada } = await import('../app/js/terapia/fluxo-entrar.js');
const { criarFluxoEsqueci } = await import('../app/js/terapia/fluxo-esqueci.js');
const { MENSAGENS_ENTRAR } = await import('../app/js/terapia/fluxo-entrar.js');
cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });

const erroDoCofre = (codigo) => Object.assign(new Error(codigo), { name: 'ErroCofre', codigo });

test('só ErroCofre com codigo "segredo-errado" é segredo errado', () => {
  assert.equal(ehSegredoErrado(erroDoCofre('segredo-errado')), true);
  for (const outro of [
    erroDoCofre('cofre-quebrado'), erroDoCofre('cofre-mudou'), erroDoCofre('conflito-gravacao'),
    new TypeError('x'), new Error('segredo-errado'), { name: 'ErroCofre' }, { codigo: 'segredo-errado' },
    null, undefined, 'segredo-errado', 0,
  ]) {
    assert.equal(ehSegredoErrado(outro), false);
  }
});

test('o erro real do cofre (PIN errado de verdade) passa na pergunta', async () => {
  falso.memoria.clear(); cofre.trancar();
  await cofre.criarCofre({ pin: '482916', codigo: 'ABCDEFGHJKLMNPQRSTUVWXY2', dados: {} });
  cofre.trancar();
  await assert.rejects(() => cofre.abrirComPin('371528'), (e) => ehSegredoErrado(e));
  falso.memoria.clear();
});

test('entrar com PIN: só segredo-errado conta no freio; cofre quebrado e TypeError não, e a mensagem do inesperado é fixa', async () => {
  for (const [erro, conta, motivo] of [
    [erroDoCofre('segredo-errado'), true, 'incorreto'],
    [erroDoCofre('cofre-quebrado'), false, 'inesperado'],
    [new TypeError('detalhe secreto'), false, 'inesperado'],
  ]) {
    falso.memoria.clear();
    const freio = criarFreio({ armazenamento: falso });
    const entrada = criarEntrada({ cofre: { abrirComPin: async () => { throw erro; }, trancar() {} }, freio });
    const r = await entrada.entrar('482916');
    assert.deepEqual(r, { ok: false, motivo });
    assert.equal(falso.getItem(CHAVE_FREIO) !== null, conta);
  }
  assert.equal(MENSAGENS_ENTRAR.inesperado, 'Não foi possível abrir agora. Tente de novo.');
});

test('"Esqueci o PIN": só segredo-errado conta no freio; o resto é "inesperado" fixo', async () => {
  for (const [erro, conta, motivo] of [
    [erroDoCofre('segredo-errado'), true, 'incorreto'],
    [erroDoCofre('cofre-quebrado'), false, 'inesperado'],
    [new TypeError('detalhe secreto'), false, 'inesperado'],
  ]) {
    falso.memoria.clear();
    const freio = criarFreio({ armazenamento: falso });
    const esqueci = criarFluxoEsqueci({ cofre: { abrirComCodigo: async () => { throw erro; }, trancar() {} }, freio });
    const r = await esqueci.conferirCodigo('ABCDEFGHJKLMNPQRSTUVWXY2');
    assert.deepEqual(r, { ok: false, motivo });
    assert.equal(falso.getItem(CHAVE_FREIO) !== null, conta);
  }
});
