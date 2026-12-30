// Testes de humor.js (E2-F4-H1): funções puras. Dados FICTÍCIOS.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NOTAS, notaValida, palavraDaNota, classificar, humorDoDia, comHumor, semHumor, podeGravar } from '../app/js/terapia/humor.js';

const D1 = '2026-12-26';
const D2 = '2026-12-27';

test('escala: 5 notas com palavra', () => {
  assert.deepEqual(NOTAS.map((n) => n.nota), [1, 2, 3, 4, 5]);
  assert.equal(palavraDaNota(4), 'Bem');
  assert.equal(palavraDaNota(1), 'Muito mal');
  assert.equal(palavraDaNota(6), null);
});

test('notaValida só aceita inteiro de 1 a 5', () => {
  for (const n of [1, 2, 3, 4, 5]) assert.equal(notaValida(n), true);
  for (const n of [0, 6, -1, 2.5, '3', null, undefined, NaN, Infinity, [], {}]) assert.equal(notaValida(n), false);
});

test('classificar: vazio, ok, versão nova e ilegível', () => {
  assert.equal(classificar({}), 'vazio');
  assert.equal(classificar({ versao: 1, dias: {} }), 'ok');
  assert.equal(classificar({ versao: 1, dias: { [D1]: { humor: 3 } } }), 'ok');
  assert.equal(classificar({ versao: 2, dias: {} }), 'versao-nova');
  assert.equal(classificar({ versao: 99 }), 'versao-nova');
  for (const x of [null, undefined, 'texto', 5, [], [1], { nota: 'x' }, { versao: 1 }, { versao: 1, dias: [] },
    { versao: 1, dias: 'x' }, { versao: '1', dias: {} }, { versao: 0, dias: {} }, { versao: 1.5, dias: {} }, { dias: {} }]) {
    assert.equal(classificar(x), 'ilegivel', JSON.stringify(x));
  }
});

test('humorDoDia: lê o dia, e dia/humor estranho vira null', () => {
  const dados = { versao: 1, dias: { [D1]: { humor: 4 }, [D2]: { humor: 9 }, '2026-12-28': 'x', '2026-02-31': { humor: 2 } } };
  assert.equal(humorDoDia(dados, D1), 4);
  assert.equal(humorDoDia(dados, D2), null, 'nota fora da escala');
  assert.equal(humorDoDia(dados, '2026-12-28'), null, 'dia que não é objeto');
  assert.equal(humorDoDia(dados, '2026-12-29'), null, 'dia sem registro');
  assert.equal(humorDoDia(dados, '2026-02-31'), null, 'dia que não existe');
  assert.equal(humorDoDia(dados, '__proto__'), null);
  assert.equal(humorDoDia(dados, 'constructor'), null);
  assert.equal(humorDoDia({}, D1), null);
  assert.equal(humorDoDia({ versao: 2, dias: { [D1]: { humor: 4 } } }, D1), null);
  assert.equal(humorDoDia(null, D1), null);
});

test('comHumor: cofre vazio vira versao 1 com o dia; não muda o objeto recebido', () => {
  const antes = {};
  const novo = comHumor(antes, D1, 4);
  assert.deepEqual(novo, { versao: 1, dias: { [D1]: { humor: 4 } } });
  assert.deepEqual(antes, {});
  assert.notEqual(novo, antes);
});

test('comHumor: troca a nota do dia, mantém os outros dias e não muda o original', () => {
  const antes = { versao: 1, dias: { [D1]: { humor: 2 }, [D2]: { humor: 5 } } };
  const copia = structuredClone(antes);
  const novo = comHumor(antes, D1, 4);
  assert.deepEqual(novo.dias, { [D1]: { humor: 4 }, [D2]: { humor: 5 } });
  assert.deepEqual(antes, copia);
});

test('comHumor preserva campos desconhecidos (do arquivo e do dia)', () => {
  const antes = { versao: 1, extra: { a: 1 }, dias: { [D1]: { humor: 2, frase: 'futuro' }, [D2]: { outro: true } } };
  const novo = comHumor(antes, D1, 5);
  assert.deepEqual(novo, { versao: 1, extra: { a: 1 }, dias: { [D1]: { humor: 5, frase: 'futuro' }, [D2]: { outro: true } } });
  const novo2 = comHumor(antes, D2, 3);
  assert.deepEqual(novo2.dias[D2], { outro: true, humor: 3 });
});

test('comHumor: dia estranho no disco é trocado só nesse dia', () => {
  const antes = { versao: 1, dias: { [D1]: 'lixo', [D2]: { humor: 3 } } };
  const novo = comHumor(antes, D1, 2);
  assert.deepEqual(novo.dias, { [D1]: { humor: 2 }, [D2]: { humor: 3 } });
});

test('comHumor recusa (null): versão nova, ilegível, dia inválido, nota inválida', () => {
  assert.equal(comHumor({ versao: 2, dias: {} }, D1, 3), null);
  assert.equal(comHumor({ nota: 'x' }, D1, 3), null);
  assert.equal(comHumor([], D1, 3), null);
  assert.equal(comHumor({}, '2026-02-31', 3), null);
  assert.equal(comHumor({}, '__proto__', 3), null);
  assert.equal(comHumor({}, D1, 6), null);
  assert.equal(comHumor({}, D1, '3'), null);
});

test('comHumor com chave "__proto__" do disco não contamina nada', () => {
  const dados = JSON.parse('{"versao":1,"dias":{"__proto__":{"humor":1}}}');
  const novo = comHumor(dados, D1, 3);
  assert.equal(({}).humor, undefined);
  assert.equal(humorDoDia(novo, D1), 3);
  assert.equal(Object.hasOwn(novo.dias, '__proto__'), true, 'entrada desconhecida continua intacta');
});

test('semHumor: tira o humor; dia sem outros campos some; com campos só sai o humor', () => {
  const antes = { versao: 1, dias: { [D1]: { humor: 4 }, [D2]: { humor: 2, frase: 'x' } } };
  const copia = structuredClone(antes);
  assert.deepEqual(semHumor(antes, D1), { versao: 1, dias: { [D2]: { humor: 2, frase: 'x' } } });
  assert.deepEqual(semHumor(antes, D2), { versao: 1, dias: { [D1]: { humor: 4 }, [D2]: { frase: 'x' } } });
  assert.deepEqual(antes, copia);
});

test('semHumor: dia sem registro e cofre vazio não mudam nada; recusa o que não entende', () => {
  assert.deepEqual(semHumor({}, D1), {});
  assert.deepEqual(semHumor({ versao: 1, dias: { [D2]: { humor: 1 } } }, D1), { versao: 1, dias: { [D2]: { humor: 1 } } });
  assert.equal(semHumor({ versao: 3 }, D1), null);
  assert.equal(semHumor('x', D1), null);
  assert.equal(semHumor({}, 'abc'), null);
});

test('podeGravar: só vazio e ok', () => {
  assert.equal(podeGravar({}), true);
  assert.equal(podeGravar({ versao: 1, dias: {} }), true);
  assert.equal(podeGravar({ versao: 2 }), false);
  assert.equal(podeGravar(null), false);
});
