// E2-F2-H6 (passada do qa): a entrada (fluxo-entrar) com o cofre REAL e duas abas.
// Cenário: a aba A está aberta; a aba B apaga e recria a terapia; A tenta trancar gravando um
// texto pendente. Dados FICTÍCIOS.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso, TERAPIA } from './auxiliar.js';

const falso = instalarLocalStorageFalso();
const A = await import('../app/js/terapia/cofre.js');
const B = await import('../app/js/terapia/cofre.js?aba=B');
const { criarEntrada } = await import('../app/js/terapia/fluxo-entrar.js');
A.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });
const PIN = '482916';
const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXY2';

async function prepararAbaAAberta(pendente) {
  falso.memoria.clear();
  A.trancar(); B.trancar();
  await A.criarCofre({ pin: PIN, codigo: CODIGO, dados: { nota: 'ficticia' } });
  A.trancar();
  const entrada = criarEntrada({ cofre: A, obterPendente: () => pendente });
  assert.deepEqual(await entrada.entrar(PIN), { ok: true });
  return entrada;
}

test('aba A aberta, B apaga e recria: trancar com texto pendente NAO sobrescreve o cofre novo', async () => {
  const entrada = await prepararAbaAAberta({ nota: 'texto da aba A' });
  // Aba B: abre (para poder apagar, tranca), apaga e cria outra terapia.
  B.trancar();
  assert.equal(B.apagarTerapia().ok, true);
  await B.criarCofre({ pin: '905817', codigo: 'ZZZZZZZZZZZZZZZZZZZZZZZZ', dados: { nota: 'cofre novo' } });
  const textoNovo = falso.getItem(TERAPIA);
  const r = await entrada.trancarAgora();
  assert.equal(falso.getItem(TERAPIA), textoNovo, 'o disco do cofre novo ficou intacto');
  assert.equal(A.estaAberto(), false, 'a chave da aba A foi descartada');
  // Comportamento de hoje (ACHADO do qa, para a E2-F2-H7 / E2-F4-H1): a entrada cai em
  // 'falha-gravacao' (a tela diz "a terapia continua aberta", mas o cofre ja esta trancado).
  // Nada se perde e ha saida: "Trancar mesmo assim" leva a tela do PIN.
  assert.deepEqual(r, { ok: false, motivo: 'gravacao' });
  assert.equal(entrada.obterEstado(), 'falha-gravacao');
  entrada.trancarMesmoAssim();
  assert.equal(entrada.obterEstado(), 'trancada');
  assert.equal(falso.getItem(TERAPIA), textoNovo);
});
