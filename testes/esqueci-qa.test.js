// Testes extras do `qa` para "Esqueci o PIN" (E2-F2-H3): armazenamento bloqueado e espera que sobrevive
// a recarregar a página. Cofre real (poucas iterações), localStorage falso e relógio falso.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso } from './auxiliar.js';
import { criarRelogioFalso } from './auxiliar-tempo.js';

const falso = instalarLocalStorageFalso();
const cofre = await import('../app/js/terapia/cofre.js');
const { criarFluxoEsqueci } = await import('../app/js/terapia/fluxo-esqueci.js');
const { criarFreio } = await import('../app/js/terapia/freio.js');
cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });

const PIN = '482916';
const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXY2';
const ERRADO = 'ZZZZZZZZZZZZZZZZZZZZZZZZ';

async function cofreNovo() {
  falso.memoria.clear();
  falso.falharAoGravar = false;
  cofre.trancar();
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: { nota: 'inicial' } });
  cofre.trancar();
}

test('armazenamento bloqueado: o cofre vira "quebrado" (nunca "ok"), então o "Esqueci o PIN" nem é oferecido', async () => {
  await cofreNovo();
  assert.equal(cofre.estadoDoCofre(), 'ok');
  const originais = { getItem: falso.getItem, key: falso.key };
  falso.getItem = () => { throw new Error('bloqueado'); };
  falso.key = () => { throw new Error('bloqueado'); };
  try {
    assert.equal(cofre.estadoDoCofre(), 'quebrado');
  } finally {
    falso.getItem = originais.getItem;
    falso.key = originais.key;
  }
});

test('armazenamento que passa a lançar erro no meio: mensagem fixa "inesperado", não conta no freio e o cofre segue trancado', async () => {
  await cofreNovo();
  const rel = criarRelogioFalso();
  const freio = criarFreio({ armazenamento: falso, agora: rel.agora });
  const esqueci = criarFluxoEsqueci({ cofre, freio });
  const original = falso.getItem;
  falso.getItem = () => { throw new Error('bloqueado'); };
  let r;
  try {
    r = await esqueci.conferirCodigo(CODIGO);
  } finally {
    falso.getItem = original;
  }
  assert.deepEqual(r, { ok: false, motivo: 'inesperado' });
  assert.equal(cofre.estaAberto(), false);
  assert.equal(freio.tentativasRestantes(), null, 'nada contou');
  assert.equal(esqueci.obterPasso(), 'codigo');
});

test('recarregar a página não zera a espera: freio novo sobre o mesmo armazenamento barra até o código certo, sem chamar o cofre', async () => {
  await cofreNovo();
  const rel = criarRelogioFalso();
  const antes = criarFreio({ armazenamento: falso, agora: rel.agora });
  const fluxoAntes = criarFluxoEsqueci({ cofre, freio: antes });
  for (let i = 0; i < 5; i++) await fluxoAntes.conferirCodigo(ERRADO);
  // "Recarregou": tudo novo, só o armazenamento é o mesmo.
  const depois = criarFreio({ armazenamento: falso, agora: rel.agora });
  let chamadas = 0;
  const cofreContado = { ...cofre, abrirComCodigo: (c) => { chamadas++; return cofre.abrirComCodigo(c); }, trancar: () => cofre.trancar(), redefinirPinComCodigo: cofre.redefinirPinComCodigo };
  const fluxoDepois = criarFluxoEsqueci({ cofre: cofreContado, freio: depois });
  const r = await fluxoDepois.conferirCodigo(CODIGO);
  assert.equal(r.ok, false);
  assert.equal(r.motivo, 'espera');
  assert.ok(r.segundos > 0 && r.segundos <= 30);
  assert.equal(chamadas, 0);
  rel.passar(31 * 1000);
  assert.deepEqual(await fluxoDepois.conferirCodigo(CODIGO), { ok: true });
  assert.equal(chamadas, 1);
  assert.equal(cofre.estaAberto(), false, 'tranca na hora');
});
