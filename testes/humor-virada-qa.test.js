// E2-F4-H1, casos de borda do qa: virada de mês e de ano com o humor, inclusive ao trancar.
// Cofre de VERDADE, poucas iterações, dados FICTÍCIOS.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso, TERAPIA } from './auxiliar.js';

const falso = instalarLocalStorageFalso();
const cofre = await import('../app/js/terapia/cofre.js');
const { criarFluxoHumor } = await import('../app/js/terapia/fluxo-humor.js');
const { criarEntrada } = await import('../app/js/terapia/fluxo-entrar.js');
cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });
const PIN = '482916';
const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXY2';

async function preparar() {
  falso.memoria.clear();
  cofre.trancar();
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: {} });
}

async function guardarEm(fluxo, nota) {
  await fluxo.abrir();
  fluxo.escolher(nota);
  assert.equal((await fluxo.guardar()).ok, true);
}

test('virada de mês, de ano e 29/02: cada dia fica separado e nenhum apaga o outro', async () => {
  await preparar();
  let dia;
  const fluxo = criarFluxoHumor({ cofre, hoje: () => dia });
  const dias = ['2026-12-31', '2027-01-01', '2027-02-28', '2027-03-01', '2028-02-29', '2028-03-01'];
  for (const [i, d] of dias.entries()) {
    dia = d;
    await guardarEm(fluxo, (i % 5) + 1);
  }
  const guardado = (await cofre.lerDados()).dias;
  assert.deepEqual(Object.keys(guardado).sort(), dias);
  assert.deepEqual(dias.map((d) => guardado[d].humor), [1, 2, 3, 4, 5, 1]);
});

test('marcou em 31/12 e a terapia trancou em 01/01: grava no dia que estava na tela (D81)', async () => {
  await preparar();
  let dia = '2026-12-31';
  const humor = criarFluxoHumor({ cofre, hoje: () => dia });
  const entrada = criarEntrada({
    cofre,
    obterPendente: humor.obterPendente,
    gravarPendente: humor.gravarPendente,
    aoDescartar: humor.descartar,
  });
  cofre.trancar();
  assert.equal((await entrada.entrar(PIN)).ok, true);
  await humor.abrir();
  humor.escolher(4);
  dia = '2027-01-01'; // passou da meia-noite com a tela aberta
  assert.equal((await entrada.trancarAgora()).ok, true);
  assert.equal(entrada.obterAvisoHumor(), 'guardado');
  assert.equal(falso.memoria.get(TERAPIA).includes('2026-12-31'), false, 'a data não fica em texto aberto');
  await cofre.abrirComPin(PIN);
  assert.deepEqual((await cofre.lerDados()).dias, { '2026-12-31': { humor: 4 } });
  // Ao abrir de novo, o cartão é do dia novo, sem nada marcado.
  await humor.abrir();
  assert.equal(humor.obterDia(), '2027-01-01');
  assert.equal(humor.obterGuardado(), null);
  assert.equal(humor.obterPendente(), null);
});
