// Testes extras do qa para "Apagar a terapia e recomeçar" (E2-F3-H3), sem DOM, com o cofre de verdade.
// Dados fictícios. Complementam apagar-cofre, apagar-fluxo e apagar-varredura.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso, TERAPIA } from './auxiliar.js';

const falso = instalarLocalStorageFalso();
const sessao = new Map();
globalThis.sessionStorage = {
  get length() { return sessao.size; },
  key: (i) => [...sessao.keys()][i] ?? null,
  getItem: (k) => sessao.get(k) ?? null,
  setItem: (k, v) => sessao.set(k, String(v)),
  removeItem: (k) => sessao.delete(k),
};
const cofre = await import('../app/js/terapia/cofre.js');
const { criarFreio, CHAVE_FREIO, ERROS_ATE_ESPERAR } = await import('../app/js/terapia/freio.js');
const { criarFluxoApagar, palavraConfere, PALAVRA_APAGAR } = await import('../app/js/terapia/fluxo-apagar.js');
cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });

const PIN = '482916';
const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXY2';
const QUEBRADA = 'minhaRotina:terapia-quebrada';
const CONVITE = 'minhaRotina:convite-instalar-dispensado';
const DADOS = 'minhaRotina:dados';
const terapiaChaves = () => [...falso.memoria.keys(), ...sessao.keys()].filter((k) => cofre.ehChaveDaTerapia(k));

async function cofreTrancado() {
  falso.memoria.clear(); sessao.clear(); cofre.trancar();
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: { nota: 'texto ficticio' } });
  cofre.trancar();
}

test('palavra: parecidas visualmente (cirílico, grega, largura total) e "APAGA" NÃO confirmam', () => {
  const cirilico = 'АРАGAR'; // А e Р cirílicos
  const cirilico2 = 'APAGAР'; // Р final cirílico
  const total = 'ＡＰＡＧＡＲ'; // largura total
  for (const ruim of [cirilico, cirilico2, total, 'APAGA', 'APAGAR2', 'APAGAR APAGAR', 'A\u200bPAGAR', 'APAGAR\u200b']) {
    assert.equal(palavraConfere(ruim), false, JSON.stringify(ruim));
  }
  for (const ok of ['apagar', ' APAGAR ', 'Apagar', '\u00a0apagar\u00a0']) assert.equal(palavraConfere(ok), true, JSON.stringify(ok));
  // Observação: acento ("ÁPAGAR") não é ignorado hoje; a palavra é comparada letra a letra.
  assert.equal(palavraConfere('ÁPAGAR'), false);
});

test('com cofre real: palavra errada (parecida) nunca apaga; a certa apaga', async () => {
  await cofreTrancado();
  const f = criarFluxoApagar({ cofre });
  f.iniciar(); f.continuar();
  for (const ruim of ['APAGA', 'АРАGAR', 'apagar!', '']) {
    assert.equal((await f.apagar(ruim)).motivo, 'palavra');
    assert.equal(cofre.estadoDoCofre(), 'ok');
  }
  assert.deepEqual(await f.apagar('apagar'), { ok: true });
  assert.equal(cofre.estadoDoCofre(), 'nenhum');
});

test('cofre trancado com freio em espera: apaga, não sobra nenhuma chave e o convite/tarefas/chaves parecidas ficam', async () => {
  await cofreTrancado();
  const freio = criarFreio({ armazenamento: falso });
  for (let i = 0; i < ERROS_ATE_ESPERAR; i++) freio.aoErrar();
  assert.equal(freio.podeTentar().ok, false);
  falso.setItem(DADOS, '{"tarefas":[{"t":"x"}],"areas":[]}');
  falso.setItem(CONVITE, '1');
  falso.setItem('minhaRotina:terapias-x', 'parecida');
  falso.setItem('minhaRotina:terapi', 'curta');
  falso.setItem('outraCoisa:terapia', 'de outro app');
  sessao.set('minhaRotina:tela', 'ok'); // sessionStorage de outra coisa não é da terapia
  assert.deepEqual(cofre.apagarTerapia(), { ok: true });
  freio.zerar();
  assert.deepEqual(terapiaChaves(), []);
  assert.equal(falso.getItem(DADOS), '{"tarefas":[{"t":"x"}],"areas":[]}');
  assert.equal(falso.getItem(CONVITE), '1');
  assert.equal(falso.getItem('minhaRotina:terapias-x'), 'parecida');
  assert.equal(falso.getItem('minhaRotina:terapi'), 'curta');
  assert.equal(falso.getItem('outraCoisa:terapia'), 'de outro app');
  assert.equal(sessao.get('minhaRotina:tela'), 'ok');
  assert.equal(freio.podeTentar().ok, true);
});

test('cofre quebrado (lixo) COM freio em espera: apaga tudo e depois cria cofre novo; PIN antigo não abre o novo', async () => {
  falso.memoria.clear(); sessao.clear(); cofre.trancar();
  falso.setItem(TERAPIA, '{lixo');
  const freio = criarFreio({ armazenamento: falso });
  for (let i = 0; i < ERROS_ATE_ESPERAR; i++) freio.aoErrar();
  assert.equal(cofre.estadoDoCofre(), 'quebrado');
  assert.deepEqual(cofre.apagarTerapia(), { ok: true });
  freio.zerar();
  assert.deepEqual(terapiaChaves(), []);
  // Repetir é seguro.
  assert.deepEqual(cofre.apagarTerapia(), { ok: true });
  // Cofre novo com PIN e código novos.
  await cofre.criarCofre({ pin: '735018', codigo: 'ZYXWVUTSRQPNMLKJHGFEDCB3', dados: {} });
  cofre.trancar();
  await assert.rejects(() => cofre.abrirComPin(PIN), (e) => e.codigo === 'segredo-errado');
  assert.equal(freio.podeTentar().ok, true);
});

test('cofre aberto (chave viva na memória): o fluxo e a função recusam, e nada é apagado', async () => {
  await cofreTrancado();
  await cofre.abrirComPin(PIN);
  const antes = JSON.stringify([...falso.memoria.entries()]);
  const f = criarFluxoApagar({ cofre });
  assert.deepEqual(f.iniciar(), { ok: false, motivo: 'aberto' });
  assert.deepEqual(cofre.apagarTerapia(), { ok: false, motivo: 'aberto' });
  assert.equal(JSON.stringify([...falso.memoria.entries()]), antes);
  assert.equal(cofre.estaAberto(), true);
  cofre.trancar();
});

test('clique duplo com cofre real: uma só execução e depois "repetir apagar" continua ok', async () => {
  await cofreTrancado();
  const f = criarFluxoApagar({ cofre });
  f.iniciar(); f.continuar();
  const [a, b, c] = await Promise.all([f.apagar('APAGAR'), f.apagar('APAGAR'), f.apagar('APAGAR')]);
  assert.equal([a, b, c].filter((r) => r.ok).length, 1);
  assert.deepEqual(terapiaChaves(), []);
  assert.deepEqual(cofre.apagarTerapia(), { ok: true });
});

test('falha em cada passo com cofre real e fluxo: fica na falha, "Tentar de novo" termina, e reiniciar volta ao passo 1', async () => {
  for (const chave of [QUEBRADA, TERAPIA, CHAVE_FREIO]) {
    await cofreTrancado();
    falso.setItem(QUEBRADA, 'cópia');
    falso.setItem(CHAVE_FREIO, '{"erros":5}'); // freio com resto, para o passo 3 ter o que falhar
    const original = falso.removeItem;
    falso.removeItem = (k) => { if (k === chave) throw new Error('bloqueado'); return original(k); };
    const f = criarFluxoApagar({ cofre });
    f.iniciar(); f.continuar();
    const r = await f.apagar(PALAVRA_APAGAR);
    assert.deepEqual(r, { ok: false, motivo: 'falha' });
    assert.equal(f.obterPasso(), 'falha');
    if (chave !== CHAVE_FREIO) {
      assert.notEqual(cofre.estadoDoCofre(), 'nenhum'); // resto conta como cofre existente
    } else {
      // Falha no passo 3 deixa só o freio: o aparelho conta como vazio, e o freio velho não se herda.
      assert.deepEqual(terapiaChaves(), [CHAVE_FREIO]);
      assert.equal(cofre.estadoDoCofre(), 'nenhum');
      falso.removeItem = original;
      await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: {} });
      assert.equal(falso.getItem(CHAVE_FREIO), null, 'o freio velho não passa para a terapia nova');
      cofre.trancar();
      falso.removeItem(TERAPIA);
      falso.setItem(CHAVE_FREIO, '{"erros":5}');
      falso.removeItem = (k) => { if (k === chave) throw new Error('bloqueado'); return original(k); };
    }
    f.reiniciar();
    assert.equal(f.obterPasso(), 'aviso'); // esconder/trocar de aba volta ao passo 1
    falso.removeItem = original;
    f.continuar();
    assert.deepEqual(await f.apagar('apagar'), { ok: true });
    assert.deepEqual(terapiaChaves(), []);
  }
});

test('reiniciar (esconder/trocar de aba) em qualquer passo nunca apaga e nada vai para storage', async () => {
  await cofreTrancado();
  const f = criarFluxoApagar({ cofre });
  const antes = JSON.stringify([...falso.memoria.entries()]);
  f.iniciar(); f.reiniciar(); assert.equal(f.obterPasso(), 'aviso');
  f.continuar(); f.reiniciar(); assert.equal(f.obterPasso(), 'aviso');
  assert.equal(JSON.stringify([...falso.memoria.entries()]), antes);
  assert.equal(sessao.size, 0);
  assert.equal(cofre.estadoDoCofre(), 'ok');
});
