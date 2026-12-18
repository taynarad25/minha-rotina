// Testes do freio de tentativas (E2-F2-H2, parte 2), sem tela e sem DOM.
// O armazenamento e o relógio são falsos: nada é gravado de verdade e ninguém espera de verdade.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  criarFreio, CHAVE_FREIO, ERROS_ATE_ESPERAR, ESPERAS_SEGUNDOS, esperaParaErros,
  tentativasAntesDaEspera, formatarEspera, falarEspera,
} from '../app/js/terapia/freio.js';

// Armazenamento falso (igual ao localStorage no que o freio usa).
function armazenamentoFalso() {
  const m = new Map();
  return {
    m,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
  };
}
// Relógio que só anda quando o teste manda.
function relogioFalso(inicio = 1_700_000_000_000) {
  const r = { t: inicio, agora: () => r.t, passar: (s) => { r.t += s * 1000; } };
  return r;
}
function novo() {
  const arm = armazenamentoFalso();
  const rel = relogioFalso();
  const freio = criarFreio({ armazenamento: arm, agora: rel.agora });
  return { arm, rel, freio, outroCarregamento: () => criarFreio({ armazenamento: arm, agora: rel.agora }) };
}
const errar = (freio, n) => { for (let i = 0; i < n; i++) freio.aoErrar(); };

test('os números da espera ficam numa lista só', () => {
  assert.equal(ERROS_ATE_ESPERAR, 5);
  assert.deepEqual(ESPERAS_SEGUNDOS, [30, 60, 300, 900]);
});

test('4 erros ainda deixam tentar; o 5º manda esperar 30 s', () => {
  const { freio } = novo();
  errar(freio, 4);
  assert.deepEqual(freio.podeTentar(), { ok: true });
  freio.aoErrar();
  assert.deepEqual(freio.podeTentar(), { ok: false, segundos: 30 });
});

test('sequência de esperas: 30 s, 1 min, 5 min, 15 min e teto de 15 min', () => {
  const { freio, rel } = novo();
  const esperado = [30, 60, 300, 900, 900, 900];
  for (const segundos of esperado) {
    errar(freio, 5);
    assert.deepEqual(freio.podeTentar(), { ok: false, segundos });
    rel.passar(segundos); // a espera acaba exatamente agora
    assert.deepEqual(freio.podeTentar(), { ok: true });
  }
  assert.equal(esperaParaErros(500), 900);
});

test('a espera diminui com o tempo e termina no instante certo', () => {
  const { freio, rel } = novo();
  errar(freio, 5);
  rel.passar(10);
  assert.deepEqual(freio.podeTentar(), { ok: false, segundos: 20 });
  rel.passar(19.5);
  assert.deepEqual(freio.podeTentar(), { ok: false, segundos: 1 });
  rel.passar(0.5);
  assert.deepEqual(freio.podeTentar(), { ok: true });
});

test('acertar o PIN zera os erros e apaga a chave', () => {
  const { freio, arm } = novo();
  errar(freio, 3);
  assert.ok(arm.m.has(CHAVE_FREIO));
  freio.aoAcertar();
  assert.equal(arm.m.has(CHAVE_FREIO), false);
  errar(freio, 4); // recomeça do zero: ainda não é a hora
  assert.deepEqual(freio.podeTentar(), { ok: true });
});

test('recarregar a página NÃO zera: outro freio sobre o mesmo armazenamento continua a espera', () => {
  const { freio, rel, outroCarregamento } = novo();
  errar(freio, 5);
  rel.passar(5);
  const depois = outroCarregamento();
  assert.deepEqual(depois.podeTentar(), { ok: false, segundos: 25 });
  rel.passar(25);
  assert.deepEqual(outroCarregamento().podeTentar(), { ok: true });
  // Os erros seguidos também sobrevivem: mais 5 erros dão a espera seguinte (1 min).
  const f2 = outroCarregamento();
  errar(f2, 5);
  assert.deepEqual(f2.podeTentar(), { ok: false, segundos: 60 });
});

test('só dois números em texto aberto, sem segredo nenhum', () => {
  const { freio, arm } = novo();
  errar(freio, 5);
  assert.equal(arm.m.size, 1);
  const guardado = JSON.parse(arm.m.get(CHAVE_FREIO));
  assert.deepEqual(Object.keys(guardado).sort(), ['erros', 'libera']);
  assert.equal(typeof guardado.erros, 'number');
  assert.equal(typeof guardado.libera, 'number');
  assert.equal(guardado.erros, 5);
});

test('dado quebrado, apagado ou absurdo vira "sem erros" e não trava', () => {
  const ruins = [
    'isto não é json', '', 'null', '[]', '42', '"texto"', '{}',
    '{"erros":"5","libera":1}', '{"erros":-1,"libera":0}', '{"erros":2.5,"libera":0}',
    '{"erros":1e9,"libera":0}', '{"erros":5,"libera":-10}', '{"erros":5,"libera":"x"}',
    '{"erros":5,"libera":null}',
  ];
  for (const texto of ruins) {
    const { freio, arm } = novo();
    arm.m.set(CHAVE_FREIO, texto);
    assert.deepEqual(freio.podeTentar(), { ok: true }, texto);
    assert.equal(freio.tentativasRestantes(), null, texto);
    // E o próximo erro é o 1º de uma conta nova (e substitui o dado ruim).
    freio.aoErrar();
    assert.equal(JSON.parse(arm.m.get(CHAVE_FREIO)).erros, 1, texto);
  }
});

test('armazenamento que quebra ao ler ou gravar não trava o app', () => {
  const rel = relogioFalso();
  const quebrado = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); }, removeItem() { throw new Error('x'); } };
  const freio = criarFreio({ armazenamento: quebrado, agora: rel.agora });
  assert.deepEqual(freio.podeTentar(), { ok: true });
  errar(freio, 5); // sem gravar, o freio ainda vale enquanto a página está aberta
  assert.deepEqual(freio.podeTentar(), { ok: false, segundos: 30 });
  freio.aoAcertar();
  assert.deepEqual(freio.podeTentar(), { ok: true });
});

test('relógio voltou para trás: a espera vale inteira a partir de agora, nunca negativa nem acima do teto', () => {
  const { freio, rel, arm } = novo();
  errar(freio, 5);                 // espera de 30 s, termina em t+30
  rel.passar(-3600);               // o relógio volta 1 hora
  assert.deepEqual(freio.podeTentar(), { ok: false, segundos: 30 }); // inteira, não 3630
  assert.ok(JSON.parse(arm.m.get(CHAVE_FREIO)).libera - rel.t <= 30 * 1000); // e foi corrigida no disco
  // Mesmo para o teto de 15 min: nunca passa de 900 s.
  const b = novo();
  errar(b.freio, 20);
  b.rel.passar(-86400);
  const r = b.freio.podeTentar();
  assert.equal(r.ok, false);
  assert.ok(r.segundos <= 900 && r.segundos > 0);
  // Número de liberação gigante (dado mexido) também é cortado no teto.
  const c = novo();
  c.arm.m.set(CHAVE_FREIO, JSON.stringify({ erros: 5, libera: 9e15 }));
  assert.equal(c.freio.podeTentar().segundos, 30);
});

test('aviso de tentativas: 3º e 4º erro de cada rodada, singular certo', () => {
  const { freio } = novo();
  assert.equal(freio.tentativasRestantes(), null);
  errar(freio, 2);
  assert.equal(freio.tentativasRestantes(), null);
  freio.aoErrar();
  assert.equal(freio.tentativasRestantes(), 2);
  freio.aoErrar();
  assert.equal(freio.tentativasRestantes(), 1);
  freio.aoErrar(); // 5º: vira espera, sem aviso
  assert.equal(freio.tentativasRestantes(), null);
  assert.equal(tentativasAntesDaEspera(8), 2); // vale também nas rodadas seguintes
});

test('formato da contagem: m:ss e frase para leitor de tela', () => {
  assert.equal(formatarEspera(30), '0:30');
  assert.equal(formatarEspera(60), '1:00');
  assert.equal(formatarEspera(299), '4:59');
  assert.equal(formatarEspera(900), '15:00');
  assert.equal(formatarEspera(-5), '0:00');
  assert.equal(falarEspera(30), '30 segundos');
  assert.equal(falarEspera(60), '1 minuto');
  assert.equal(falarEspera(300), '5 minutos');
  assert.equal(falarEspera(900), '15 minutos');
});

test('falha de gravação usa a memória; com a gravação funcionando, o disco manda (outra aba acertou)', () => {
  const rel = relogioFalso();
  const m = new Map();
  let quebrar = true;
  const arm = {
    getItem: (c) => (m.has(c) ? m.get(c) : null),
    setItem: (c, v) => { if (quebrar) throw new Error('cheio'); m.set(c, v); },
    removeItem: (c) => { m.delete(c); },
  };
  const freio = criarFreio({ armazenamento: arm, agora: rel.agora });
  errar(freio, 5); // não grava: só memória
  assert.equal(freio.podeTentar().ok, false);
  quebrar = false;
  freio.aoErrar(); // 6º erro grava no disco e a memória é descartada
  assert.equal(JSON.parse(m.get(CHAVE_FREIO)).erros, 6);
  m.clear();       // "outra aba acertou": o disco foi zerado
  assert.deepEqual(freio.podeTentar(), { ok: true });
});
