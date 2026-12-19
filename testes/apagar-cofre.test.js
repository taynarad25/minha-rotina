// Testes da função de apagar a terapia (E2-F3-H3), sem tela, com o cofre de verdade.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso, TERAPIA } from './auxiliar.js';

const falso = instalarLocalStorageFalso();
// sessionStorage de mentira: o app nunca deve gravar nele; o teste confere que fica vazio.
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
cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });

const QUEBRADA = 'minhaRotina:terapia-quebrada';
const PIN = '482916';
const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXY2';
const DADOS_DO_APP = 'minhaRotina:dados';

const chavesDaTerapia = () => [...falso.memoria.keys()].filter((k) => cofre.ehChaveDaTerapia(k));

// Cofre de verdade, trancado, com freio com erros e um recado qualquer guardado.
async function cenario() {
  falso.memoria.clear();
  sessao.clear();
  cofre.trancar();
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: { nota: 'texto secreto de teste' } });
  cofre.trancar();
  const freio = criarFreio({ armazenamento: falso });
  for (let i = 0; i < ERROS_ATE_ESPERAR; i++) freio.aoErrar();
  falso.setItem('minhaRotina:terapia-recado', 'x');
  falso.setItem(DADOS_DO_APP, '{"tarefas":[]}');
  return freio;
}

// Faz o armazenamento falhar ao remover uma chave: 'lancar' dá erro, 'calar' finge que removeu.
function sabotar(chave, modo) {
  const original = falso.removeItem;
  falso.removeItem = (k) => {
    if (k !== chave) return original(k);
    if (modo === 'lancar') throw new Error('bloqueado');
    return undefined;
  };
  return () => { falso.removeItem = original; };
}

test('apagar remove cofre, cópia, freio e recado; localStorage e sessionStorage ficam sem chave da terapia', async () => {
  await cenario();
  falso.setItem(QUEBRADA, 'cópia qualquer');
  assert.ok(chavesDaTerapia().length >= 4);
  assert.deepEqual(cofre.apagarTerapia(), { ok: true });
  assert.deepEqual(chavesDaTerapia(), []);
  assert.deepEqual([...sessao.keys()].filter((k) => cofre.ehChaveDaTerapia(k)), []);
  assert.equal(sessao.size, 0);
  // Tarefas, áreas e o Dia não são tocados.
  assert.equal(falso.getItem(DADOS_DO_APP), '{"tarefas":[]}');
  assert.equal(cofre.estadoDoCofre(), 'nenhum');
  assert.equal(cofre.estaAberto(), false);
  await assert.rejects(() => cofre.lerDados(), (e) => e.codigo === 'cofre-trancado');
});

test('nada do que foi apagado sobra: nenhum valor guardado contém texto da terapia, PIN ou código', async () => {
  await cenario();
  cofre.apagarTerapia();
  const tudo = [...falso.memoria.values()].join('|');
  for (const proibido of ['texto secreto', PIN, CODIGO, 'APAGAR']) assert.ok(!tudo.includes(proibido));
});

test('com o cofre aberto a função RECUSA e nada é mexido', async () => {
  await cenario();
  await cofre.abrirComPin(PIN);
  const antes = [...falso.memoria.entries()];
  assert.deepEqual(cofre.apagarTerapia(), { ok: false, motivo: 'aberto' });
  assert.deepEqual([...falso.memoria.entries()], antes);
  assert.deepEqual(await cofre.lerDados(), { nota: 'texto secreto de teste' });
  cofre.trancar();
  assert.equal(cofre.apagarTerapia().ok, true); // trancou: agora pode
});

test('cofre quebrado é apagado junto com a cópia terapia-quebrada', async () => {
  falso.memoria.clear();
  falso.setItem(TERAPIA, 'lixo que não é envelope');
  assert.equal(cofre.estadoDoCofre(), 'quebrado'); // isto cria a cópia
  assert.ok(falso.getItem(QUEBRADA) !== null);
  assert.deepEqual(cofre.apagarTerapia(), { ok: true });
  assert.deepEqual(chavesDaTerapia(), []);
  assert.equal(cofre.estadoDoCofre(), 'nenhum');
});

test('apagar de novo, sem nada guardado, também dá certo (seguro repetir)', () => {
  falso.memoria.clear();
  assert.deepEqual(cofre.apagarTerapia(), { ok: true });
  assert.deepEqual(cofre.apagarTerapia(), { ok: true });
});

// Falha simulada em cada um dos três passos, de dois jeitos (erro e "finge que removeu").
const PASSOS = [
  ['1 (cópia)', QUEBRADA, { sobra: [QUEBRADA, TERAPIA, CHAVE_FREIO] }],
  ['2 (envelope)', TERAPIA, { sobra: [TERAPIA, CHAVE_FREIO] }],
  ['3 (freio)', CHAVE_FREIO, { sobra: [CHAVE_FREIO] }],
];
for (const [nome, chave, { sobra }] of PASSOS) {
  for (const modo of ['lancar', 'calar']) {
    test(`falha no passo ${nome} (${modo}): motivo fixo, ordem segura, aba não oferece cofre novo e repetir funciona`, async () => {
      await cenario();
      falso.setItem(QUEBRADA, 'cópia');
      const desfazer = sabotar(chave, modo);
      const r = cofre.apagarTerapia();
      assert.deepEqual(r, { ok: false, motivo: 'falha' });
      // Ordem segura: parou no passo que falhou; os seguintes NÃO foram tocados.
      for (const k of sobra) assert.ok(falso.getItem(k) !== null, `${k} deveria ter ficado`);
      if (chave === QUEBRADA) assert.ok(falso.getItem(CHAVE_FREIO) !== null);
      // Nunca "cofre sem freio com dados vivos".
      if (falso.getItem(TERAPIA) !== null) assert.ok(falso.getItem(CHAVE_FREIO) !== null);
      if (chave === CHAVE_FREIO) {
        // Só o freio sobrou (o recado é varrido só no fim): sem o recado, o aparelho conta como vazio.
        falso.memoria.delete('minhaRotina:terapia-recado');
        assert.equal(cofre.estadoDoCofre(), 'nenhum');
        falso.setItem('minhaRotina:terapia-recado', 'x');
      }
      // Com o recado (resto de verdade) sobrando, a aba NÃO trata como "sem cofre" e o cofre novo é recusado.
      assert.notEqual(cofre.estadoDoCofre(), 'nenhum');
      await assert.rejects(() => cofre.criarCofre({ pin: PIN, codigo: CODIGO }), (e) => e.codigo === (falso.getItem(TERAPIA) !== null ? 'cofre-ja-existe' : 'cofre-resto'));
      desfazer();
      // Repetir é seguro e termina o serviço.
      assert.deepEqual(cofre.apagarTerapia(), { ok: true });
      assert.deepEqual(chavesDaTerapia(), []);
      assert.equal(cofre.estadoDoCofre(), 'nenhum');
    });
  }
}

test('resto solto (só a cópia ou só um recado) conta como existente: nunca "nenhum"', () => {
  // Só o freio NÃO conta (E2-F3-H2): ele nasce ao errar o código numa restauração em aparelho vazio.
  for (const chave of [QUEBRADA, 'minhaRotina:terapia-recado']) {
    falso.memoria.clear();
    falso.setItem(chave, 'x');
    assert.equal(cofre.estadoDoCofre(), 'quebrado', chave);
    assert.equal(cofre.apagarTerapia().ok, true);
    assert.equal(cofre.estadoDoCofre(), 'nenhum');
  }
});

test('só o freio num aparelho sem cofre é "nenhum" (restauração em celular novo) e o apagar o limpa', () => {
  falso.memoria.clear();
  falso.setItem(CHAVE_FREIO, '{"erros":1,"libera":0}');
  assert.equal(cofre.estadoDoCofre(), 'nenhum');
  assert.equal(cofre.apagarTerapia().ok, true);
  assert.equal(falso.memoria.has(CHAVE_FREIO), false);
});

test('armazenamento que lança em qualquer acesso vira falha fixa, sem estourar', async () => {
  await cenario();
  const original = falso.getItem;
  falso.getItem = () => { throw new Error('bloqueado'); };
  try {
    assert.deepEqual(cofre.apagarTerapia(), { ok: false, motivo: 'falha' });
  } finally {
    falso.getItem = original;
  }
});

test('depois de apagar dá para criar um cofre novo: o PIN e o código antigos não abrem', async () => {
  const freio = await cenario();
  assert.equal(freio.podeTentar().ok, false); // havia espera
  cofre.apagarTerapia();
  freio.zerar();
  assert.equal(freio.podeTentar().ok, true); // cofre novo sem espera herdada
  const NOVO_PIN = '735018';
  const NOVO_CODIGO = 'ZYXWVUTSRQPNMLKJHGFEDCB3';
  await cofre.criarCofre({ pin: NOVO_PIN, codigo: NOVO_CODIGO, dados: {} });
  cofre.trancar();
  await assert.rejects(() => cofre.abrirComPin(PIN), (e) => e.codigo === 'segredo-errado');
  await assert.rejects(() => cofre.abrirComCodigo(CODIGO), (e) => e.codigo === 'segredo-errado');
  await cofre.abrirComPin(NOVO_PIN);
  assert.deepEqual(await cofre.lerDados(), {});
  cofre.trancar();
});

test('freio.zerar esquece também a espera que ficou só na memória (gravação falhou)', () => {
  falso.memoria.clear();
  const freio = criarFreio({ armazenamento: falso });
  falso.falharAoGravar = true;
  for (let i = 0; i < ERROS_ATE_ESPERAR; i++) freio.aoErrar();
  falso.falharAoGravar = false;
  assert.equal(freio.podeTentar().ok, false); // só na memória
  freio.zerar();
  assert.equal(freio.podeTentar().ok, true);
});

test('outra aba com a terapia aberta não ressuscita o cofre apagado ao gravar', async () => {
  await cenario();
  await cofre.abrirComPin(PIN); // esta "aba" está com o cofre aberto na memória
  falso.memoria.delete(TERAPIA); // a outra aba apagou (cofre dela estava trancado)
  falso.memoria.delete(CHAVE_FREIO);
  falso.memoria.delete('minhaRotina:terapia-recado');
  await assert.rejects(() => cofre.gravarDados({ nota: 'nova' }), (e) => e.name === 'ErroCofre' && e.codigo === 'cofre-mudou');
  assert.deepEqual(chavesDaTerapia(), []); // nada foi recriado
  cofre.trancar();
});

test('chave parecida (minhaRotina:terapias-x) NÃO é da terapia e não é apagada', async () => {
  await cenario();
  falso.setItem('minhaRotina:terapias-x', 'outra coisa');
  assert.equal(cofre.ehChaveDaTerapia('minhaRotina:terapias-x'), false);
  assert.equal(cofre.ehChaveDaTerapia('minhaRotina:terapia-nova'), true);
  assert.equal(cofre.ehChaveDaTerapia('minhaRotina:terapia:nova'), true);
  assert.deepEqual(cofre.apagarTerapia(), { ok: true });
  assert.equal(falso.getItem('minhaRotina:terapias-x'), 'outra coisa');
});
