// Testes extras do QA para a PARTE 2 de E2-F2-H2 (freio e trancar por tempo): casos de borda e
// corridas. Sem DOM, só dados fictícios, relógio falso. Complementa freio.test.js,
// bloqueio-tempo.test.js e entrar-parte2.test.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso } from './auxiliar.js';
import { criarRelogioFalso } from './auxiliar-tempo.js';

const falso = instalarLocalStorageFalso();
const cofre = await import('../app/js/terapia/cofre.js');
const { criarEntrada } = await import('../app/js/terapia/fluxo-entrar.js');
const { criarFreio, CHAVE_FREIO, ESPERAS_SEGUNDOS } = await import('../app/js/terapia/freio.js');
const { criarBloqueioTempo, TEMPO_FORA_MS, TEMPO_PARADA_MS } = await import('../app/js/terapia/bloqueio-tempo.js');
cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });

const PIN = '482916';
const ERRADO = '000001';
const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXY2';

async function cofreNovo(dados = { nota: 'inicial' }) {
  falso.memoria.clear();
  cofre.trancar();
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados });
  cofre.trancar();
}
function montar({ cofreUsado = cofre, obterPendente } = {}) {
  const rel = criarRelogioFalso();
  const freio = criarFreio({ armazenamento: falso, agora: rel.agora });
  const sozinha = [];
  const e = criarEntrada({
    cofre: cofreUsado, freio, obterPendente,
    relogio: { agora: rel.agora, agendar: rel.agendar, cancelar: rel.cancelar },
    aoTrancarSozinha: () => sozinha.push(1),
  });
  return { e, rel, freio, sozinha };
}
const dormir = () => new Promise((r) => setImmediate(r));

// ---------- Freio: borda ----------

test('freio: chave adulterada (NaN, Infinity, negativos, texto, tipos trocados) vira "sem erros"', () => {
  const ruins = ['{"erros":NaN,"libera":1}', '{"erros":5,"libera":Infinity}', '{"erros":-5,"libera":-1}',
    '{"erros":"abc","libera":"abc"}', '{"erros":[5],"libera":[1]}', '{"erros":true,"libera":true}',
    '{"erros":99999999999999999999,"libera":0}', 'undefined', 'NaN', '\u0000\u0001'];
  for (const t of ruins) {
    falso.memoria.clear();
    falso.memoria.set(CHAVE_FREIO, t);
    const rel = criarRelogioFalso();
    const f = criarFreio({ armazenamento: falso, agora: rel.agora });
    assert.deepEqual(f.podeTentar(), { ok: true }, t);
    assert.equal(f.tentativasRestantes(), null, t);
  }
});

test('freio: espera gravada gigante no futuro é cortada no teto (15 min) em todos os graus', () => {
  for (const [erros, teto] of [[5, 30], [10, 60], [15, 300], [20, 900], [95, 900]]) {
    falso.memoria.clear();
    falso.memoria.set(CHAVE_FREIO, JSON.stringify({ erros, libera: Number.MAX_SAFE_INTEGER }));
    const rel = criarRelogioFalso();
    const f = criarFreio({ armazenamento: falso, agora: rel.agora });
    const r = f.podeTentar();
    assert.equal(r.ok, false);
    assert.equal(r.segundos, teto, `erros=${erros}`);
    assert.ok(r.segundos <= ESPERAS_SEGUNDOS[ESPERAS_SEGUNDOS.length - 1]);
  }
});

test('freio: erros entre múltiplos de 5 sem libera não prendem a usuária', () => {
  falso.memoria.clear();
  falso.memoria.set(CHAVE_FREIO, JSON.stringify({ erros: 7, libera: 0 }));
  const rel = criarRelogioFalso();
  const f = criarFreio({ armazenamento: falso, agora: rel.agora });
  assert.deepEqual(f.podeTentar(), { ok: true });
  assert.equal(f.tentativasRestantes(), null); // 7 % 5 = 2: ainda sem aviso
});

// ---------- Tempo: borda ----------

function bloqueio() {
  const rel = criarRelogioFalso();
  const vencidos = [];
  const b = criarBloqueioTempo({ agora: rel.agora, agendar: rel.agendar, cancelar: rel.cancelar, aoVencer: () => vencidos.push(rel.agora()) });
  return { b, rel, vencidos };
}

test('tempo: fora por exatamente 1 min tranca; 1 ms a menos mantém', () => {
  const a = bloqueio();
  a.b.iniciar(); a.b.saiu(); a.rel.pular(TEMPO_FORA_MS - 1);
  assert.equal(a.b.voltou(), false);
  const c = bloqueio();
  c.b.iniciar(); c.b.saiu(); c.rel.pular(TEMPO_FORA_MS);
  assert.equal(c.b.voltou(), true);
});

test('tempo: salto enorme da hora para frente (dias) tranca ao voltar e no toque', () => {
  const a = bloqueio();
  a.b.iniciar(); a.b.saiu(); a.rel.pular(40 * 24 * 3600 * 1000);
  assert.equal(a.b.voltou(), true);
  const c = bloqueio();
  c.b.iniciar(); c.rel.pular(40 * 24 * 3600 * 1000); c.b.tocou();
  assert.equal(c.vencidos.length, 1);
});

test('tempo: duas saídas seguidas não reiniciam o relógio do "fora"', () => {
  const { b, rel } = bloqueio();
  b.iniciar();
  b.saiu();
  rel.pular(40 * 1000);
  b.saiu(); // segunda saída (ex.: visibilitychange e pagehide): ignorada
  rel.pular(30 * 1000); // 70 s desde a 1ª saída
  assert.equal(b.voltou(), true, 'conta desde a primeira saída');
});

test('tempo: voltar duas vezes seguidas é inofensivo', () => {
  const { b, rel } = bloqueio();
  b.iniciar(); b.saiu(); rel.pular(10 * 1000);
  assert.equal(b.voltou(), false);
  assert.equal(b.voltou(), false);
  assert.equal(b.estaAtivo(), true);
  b.saiu(); rel.pular(TEMPO_FORA_MS);
  assert.equal(b.voltou(), true);
  assert.equal(b.voltou(), false, 'a segunda não tranca de novo nem lança');
});

test('tempo: 10 min parada pelo cronômetro tranca uma vez só', () => {
  const { b, rel, vencidos } = bloqueio();
  b.iniciar(); rel.passar(TEMPO_PARADA_MS - 1);
  assert.equal(vencidos.length, 0);
  rel.passar(1);
  assert.equal(vencidos.length, 1);
  rel.passar(TEMPO_PARADA_MS * 3);
  assert.equal(vencidos.length, 1);
});

// ---------- Corridas no fluxo ----------

test('fluxo: esconder durante a ESPERA do freio não muda nada e não abre nem tranca estranho', async () => {
  await cofreNovo();
  const { e } = montar();
  for (let i = 0; i < 5; i++) await e.entrar(ERRADO);
  await e.afastar(); e.voltar(); await e.aoEsconder(); e.trancarJa();
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(e.verEspera().ok, false, 'a espera continua');
  assert.equal(cofre.estaAberto(), false);
});

test('fluxo: esconder durante "abrindo" tranca ao terminar (o freio zera, mas não abre)', async () => {
  await cofreNovo();
  const { e } = montar();
  const p = e.entrar(PIN);
  await e.afastar(); // chega no meio da derivação
  const r = await p;
  assert.equal(r.ok, false);
  assert.equal(cofre.estaAberto(), false);
  assert.equal(e.obterEstado(), 'trancada');
});

test('fluxo: esconder durante "trancando" duas vezes e voltar duas vezes termina trancada ou aberta, nunca presa', async () => {
  await cofreNovo();
  const { e, rel } = montar({ obterPendente: () => ({ x: 1 }) });
  assert.deepEqual(await e.entrar(PIN), { ok: true });
  const p1 = e.afastar();
  const p2 = e.afastar(); // segunda saída no meio da gravação
  e.voltar(); e.voltar(); // dois voltares no meio
  await p1; await p2; await dormir();
  assert.ok(['aberta', 'trancada', 'afastada'].includes(e.obterEstado()), e.obterEstado());
  assert.notEqual(e.obterEstado(), 'trancando');
  // Se ficou afastada, 1 min depois tranca ao voltar.
  if (e.obterEstado() === 'afastada') { rel.pular(TEMPO_FORA_MS); e.voltar(); }
  e.voltar();
  assert.ok(['aberta', 'trancada'].includes(e.obterEstado()));
  e.trancarMesmoAssim(); e.trancarJa();
  assert.equal(cofre.estaAberto(), false);
});

test('fluxo: toque durante "afastada" não conta nem destranca; passou 1 min tranca', async () => {
  await cofreNovo();
  const { e, rel } = montar();
  await e.entrar(PIN);
  await e.afastar();
  assert.equal(e.obterEstado(), 'afastada');
  rel.pular(TEMPO_FORA_MS - 5000);
  e.tocou(); // não conta
  rel.pular(10 * 1000); // agora 65 s fora
  e.voltar();
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(cofre.estaAberto(), false);
});

test('fluxo: pagehide seguido de pageshow (persisted) deixa trancada e sem chave', async () => {
  await cofreNovo();
  const { e } = montar();
  await e.entrar(PIN);
  await e.aoEsconder(); // pagehide
  e.trancarJa();        // pageshow com persisted
  e.voltar();
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(cofre.estaAberto(), false);
});

test('fluxo: entrar com o cofre trancado por tempo pede o PIN de novo e funciona', async () => {
  await cofreNovo();
  const { e, rel, sozinha } = montar();
  await e.entrar(PIN);
  rel.passar(TEMPO_PARADA_MS);
  await dormir();
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(e.obterRecado(), 'trancada');
  assert.equal(cofre.estaAberto(), false);
  assert.ok(sozinha.length >= 1);
  assert.deepEqual(await e.entrar(ERRADO), { ok: false, motivo: 'incorreto' });
  assert.deepEqual(await e.entrar(PIN), { ok: true });
  assert.equal(e.obterEstado(), 'aberta');
  // E o cronômetro foi rearmado para a nova sessão.
  rel.passar(TEMPO_PARADA_MS);
  await dormir();
  assert.equal(e.obterEstado(), 'trancada');
});

test('fluxo: erro durante espera de 2º grau (10 erros) pede 1 min; relógio andando para trás mantém a espera inteira', async () => {
  await cofreNovo();
  const { e, rel } = montar();
  for (let i = 0; i < 5; i++) await e.entrar(ERRADO);
  rel.pular(30 * 1000);
  for (let i = 0; i < 5; i++) await e.entrar(ERRADO);
  assert.equal(e.verEspera().segundos, 60);
  rel.pular(-3 * 3600 * 1000);
  assert.equal(e.verEspera().segundos, 60);
});

// ---------- Cofre real: freio + tempo juntos, sem vazar ----------

test('cofre real: freio e tempo juntos; storage só tem o cofre cifrado e os dois números; console mudo', async () => {
  const chamadas = [];
  const originais = {};
  for (const m of ['log', 'info', 'warn', 'error', 'debug']) { originais[m] = console[m]; console[m] = (...a) => chamadas.push([m, a]); }
  const sess = { setItem: () => { throw new Error('sessionStorage não deve ser usado'); }, getItem: () => null };
  globalThis.sessionStorage = sess;
  try {
    await cofreNovo({ nota: 'texto-fictício-de-terapia-xyz' });
    const { e, rel } = montar();
    for (let i = 0; i < 5; i++) await e.entrar(ERRADO);
    assert.equal(e.verEspera().ok, false);
    rel.pular(30 * 1000);
    await e.entrar(PIN);
    await e.afastar(); rel.pular(TEMPO_FORA_MS); e.voltar();
    for (let i = 0; i < 3; i++) await e.entrar(ERRADO);
    // Tudo que está no armazenamento:
    for (const [chave, valor] of falso.memoria) {
      assert.ok(!valor.includes(PIN) && !valor.includes(ERRADO) && !valor.includes(CODIGO), chave);
      assert.ok(!valor.includes('texto-fictício-de-terapia-xyz'), `${chave} tem terapia em texto aberto`);
    }
    const freioGuardado = JSON.parse(falso.memoria.get(CHAVE_FREIO));
    assert.deepEqual(Object.keys(freioGuardado).sort(), ['erros', 'libera']);
    assert.equal(freioGuardado.erros, 3);
    assert.equal(chamadas.length, 0, 'nada no console');
  } finally {
    for (const m of Object.keys(originais)) console[m] = originais[m];
    delete globalThis.sessionStorage;
    cofre.trancar();
  }
});
