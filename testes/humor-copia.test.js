// E2-F4-H1: o humor e a cópia da terapia (D62: VERSAO_COPIA não sobe).
// Ciclo: guardar o humor, baixar a cópia, apagar o aparelho, restaurar e ler o humor de volta.
// Dados FICTÍCIOS, cofre de verdade com poucas iterações.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso } from './auxiliar.js';

const falso = instalarLocalStorageFalso();
const cofre = await import('../app/js/terapia/cofre.js');
const copiaMod = await import('../app/js/terapia/copia.js');
const { criarFluxoHumor } = await import('../app/js/terapia/fluxo-humor.js');
const { humorDoDia } = await import('../app/js/terapia/humor.js');
cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });
const PIN = '482916';
const PIN_NOVO = '905817';
const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXY2';
const D1 = '2026-12-26';

const novoFluxo = (dia = D1) => criarFluxoHumor({ cofre, hoje: () => dia });
const recomecar = () => { falso.memoria.clear(); cofre.trancar(); };

test('a versão da cópia não sobe (D62): continua 1', () => {
  assert.equal(copiaMod.VERSAO_COPIA, 1);
});

test('ciclo: guardar, baixar a cópia, apagar o aparelho, restaurar e ler o humor', async () => {
  recomecar();
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: {} });
  const f = novoFluxo();
  await f.abrir();
  f.escolher(4);
  assert.equal((await f.guardar()).ok, true);
  // "Baixar": o texto do arquivo, como o navegador salvaria.
  const texto = JSON.stringify(copiaMod.montarCopiaDaTerapia('2026-12-26'));
  assert.equal(copiaMod.copiaValida(JSON.parse(texto)), true);
  assert.equal(texto.includes('humor'), false, 'o humor não aparece em texto aberto na cópia');
  // Apaga o aparelho todo.
  recomecar();
  // Restaura com o código e um PIN novo.
  await cofre.restaurarCopia(JSON.parse(texto), CODIGO, PIN_NOVO);
  assert.equal(cofre.estaAberto(), true);
  const dados = await cofre.lerDados();
  assert.equal(humorDoDia(dados, D1), 4);
  // Depois de restaurar, dá para registrar e trocar normalmente.
  const f2 = novoFluxo();
  await f2.abrir();
  assert.equal(f2.obterGuardado(), 4);
  f2.escolher(2);
  assert.equal((await f2.guardar()).ok, true);
  assert.equal(humorDoDia(await cofre.lerDados(), D1), 2);
});

test('cópia ANTIGA (sem humor, dados {}) restaura e vira "sem registros"; dá para registrar depois', async () => {
  recomecar();
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: {} });
  const texto = JSON.stringify(copiaMod.montarCopiaDaTerapia('2026-12-19'));
  recomecar();
  await cofre.restaurarCopia(JSON.parse(texto), CODIGO, PIN_NOVO);
  const f = novoFluxo();
  assert.deepEqual(await f.abrir(), { ok: true });
  assert.equal(f.obterGuardado(), null);
  f.escolher(5);
  assert.equal((await f.guardar()).ok, true);
  assert.equal(humorDoDia(await cofre.lerDados(), D1), 5);
});

test('cópia de teste com dados antigos de outro formato restaura, mas o cartão fica desligado e nada é apagado', async () => {
  recomecar();
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: { nota: 'texto fictício antigo' } });
  const texto = JSON.stringify(copiaMod.montarCopiaDaTerapia('2026-12-19'));
  recomecar();
  await cofre.restaurarCopia(JSON.parse(texto), CODIGO, PIN_NOVO);
  const f = novoFluxo();
  assert.deepEqual(await f.abrir(), { ok: false, motivo: 'ilegivel' });
  assert.deepEqual(await cofre.lerDados(), { nota: 'texto fictício antigo' });
});

test('a marcação ainda não guardada NÃO vai para a cópia', async () => {
  recomecar();
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: {} });
  const f = novoFluxo();
  await f.abrir();
  f.escolher(3); // pendente, sem guardar
  const texto = JSON.stringify(copiaMod.montarCopiaDaTerapia('2026-12-26'));
  recomecar();
  await cofre.restaurarCopia(JSON.parse(texto), CODIGO, PIN_NOVO);
  assert.equal(humorDoDia(await cofre.lerDados(), D1), null);
});
