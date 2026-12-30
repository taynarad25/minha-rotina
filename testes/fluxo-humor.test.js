// E2-F4-H1: fluxo do humor (fluxo-humor.js) com o cofre de VERDADE e duas abas (duas cópias do cofre
// sobre o mesmo localStorage falso). Dados FICTÍCIOS.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso, TERAPIA } from './auxiliar.js';

const falso = instalarLocalStorageFalso();
const A = await import('../app/js/terapia/cofre.js');
const B = await import('../app/js/terapia/cofre.js?aba=B');
const { criarFluxoHumor } = await import('../app/js/terapia/fluxo-humor.js');
const { criarEntrada } = await import('../app/js/terapia/fluxo-entrar.js');
A.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });
B.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });
const PIN = '482916';
const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXY2';
const D1 = '2026-12-26';
const D2 = '2026-12-27';

// Cofre criado (dados = {}) e aberto nas duas abas.
async function preparar(dados = {}) {
  falso.memoria.clear();
  A.trancar(); B.trancar();
  await A.criarCofre({ pin: PIN, codigo: CODIGO, dados });
  await B.abrirComPin(PIN);
}

// Fluxo da aba A. "relogio.dia" é o "hoje()" de mentira. "ganchos" deixa o teste mexer
// na aba B no meio de uma leitura ou gravação. "contagem" conta as gravações.
function fluxoDaAba({ dia = D1, cofre = A } = {}) {
  const relogio = { dia };
  const ganchos = { aposLer: null };
  const contagem = { lerDados: 0, gravarDados: 0, aoCofreMudou: 0, pendenteNoAviso: undefined };
  let fluxo;
  const cofreDoFluxo = {
    lerDados: async () => {
      contagem.lerDados++;
      const d = await cofre.lerDados();
      if (ganchos.aposLer) await ganchos.aposLer();
      return d;
    },
    gravarDados: async (d) => { contagem.gravarDados++; return cofre.gravarDados(d); },
  };
  fluxo = criarFluxoHumor({
    cofre: cofreDoFluxo,
    hoje: () => relogio.dia,
    aoCofreMudou: () => { contagem.aoCofreMudou++; contagem.pendenteNoAviso = fluxo.obterPendente(); },
  });
  return { fluxo, relogio, ganchos, contagem };
}
const lerDoDisco = async () => (await B.lerDados());

test('guardar: marca, guarda e o dia da tela fica com o humor; cofre vazio vira versao 1', async () => {
  await preparar();
  const { fluxo } = fluxoDaAba();
  assert.deepEqual(await fluxo.abrir(), { ok: true });
  assert.equal(fluxo.obterDia(), D1);
  assert.equal(fluxo.obterGuardado(), null);
  assert.equal(fluxo.escolher(4), true);
  assert.deepEqual(fluxo.obterPendente(), { dia: D1, nota: 4 });
  assert.deepEqual(await fluxo.guardar(), { ok: true, aviso: null });
  assert.equal(fluxo.obterPendente(), null);
  assert.equal(fluxo.obterGuardado(), 4);
  assert.deepEqual(await lerDoDisco(), { versao: 1, dias: { [D1]: { humor: 4 } } });
});

test('escolher: nota inválida, antes de abrir e "voltar à guardada" não viram pendente', async () => {
  await preparar();
  const { fluxo } = fluxoDaAba();
  assert.equal(fluxo.escolher(3), false, 'antes de abrir');
  await fluxo.abrir();
  assert.equal(fluxo.escolher(0), false);
  assert.equal(fluxo.escolher(6), false);
  assert.equal(fluxo.escolher('3'), false);
  assert.equal(fluxo.obterPendente(), null);
  assert.deepEqual(await fluxo.guardar(), { ok: false, motivo: 'nada' });
  fluxo.escolher(2); await fluxo.guardar();
  fluxo.escolher(5);
  fluxo.desistir();
  assert.equal(fluxo.obterPendente(), null, '"deixar como estava"');
  fluxo.escolher(5);
  assert.equal(fluxo.escolher(2), true, 'tocar na guardada volta a como estava');
  assert.equal(fluxo.obterPendente(), null);
});

test('dois dias: cada dia fica no seu lugar e trocar a nota no mesmo dia mantém um registro só', async () => {
  await preparar();
  const a = fluxoDaAba({ dia: D1 });
  await a.fluxo.abrir(); a.fluxo.escolher(4); await a.fluxo.guardar();
  a.relogio.dia = D2;
  await a.fluxo.abrir();
  assert.equal(a.fluxo.obterDia(), D2);
  assert.equal(a.fluxo.obterGuardado(), null, 'o dia novo começa sem humor');
  a.fluxo.escolher(2); await a.fluxo.guardar();
  a.fluxo.escolher(1); await a.fluxo.guardar(); // troca no mesmo dia
  assert.deepEqual(await lerDoDisco(), { versao: 1, dias: { [D1]: { humor: 4 }, [D2]: { humor: 1 } } });
});

test('duas abas, dias diferentes, gravação cruzada: conflito, repete uma vez e funde por dia', async () => {
  await preparar();
  const a = fluxoDaAba({ dia: D1 });
  await a.fluxo.abrir();
  a.fluxo.escolher(4);
  // Depois de A ler (1ª vez), B grava o dia D2: A tomará conflito-gravacao e repetirá.
  let uma = true;
  a.ganchos.aposLer = async () => {
    if (!uma) return;
    uma = false;
    await B.gravarDados({ versao: 1, dias: { [D2]: { humor: 2 } } });
  };
  assert.deepEqual(await a.fluxo.guardar(), { ok: true, aviso: null });
  assert.equal(a.contagem.lerDados, 3, 'abrir + 2 leituras do guardar');
  assert.equal(a.contagem.gravarDados, 2, 'a 1ª recusada, a 2ª valeu');
  assert.deepEqual(await lerDoDisco(), { versao: 1, dias: { [D1]: { humor: 4 }, [D2]: { humor: 2 } } });
});

test('mesmo dia em duas abas: vale o escolhido agora e vem o aviso "outro-humor" com a nota que estava lá', async () => {
  await preparar();
  const a = fluxoDaAba({ dia: D1 });
  await a.fluxo.abrir();
  a.fluxo.escolher(5);
  await B.gravarDados({ versao: 1, dias: { [D1]: { humor: 2 } } }); // a outra aba gravou o MESMO dia
  const r = await a.fluxo.guardar();
  assert.deepEqual(r, { ok: true, aviso: { tipo: 'outro-humor', nota: 2 } });
  assert.deepEqual(a.fluxo.obterAviso(), { tipo: 'outro-humor', nota: 2 });
  assert.equal(a.fluxo.obterGuardado(), 5);
  assert.equal((await lerDoDisco()).dias[D1].humor, 5);
  a.fluxo.escolher(3); // trocar de carinha apaga o aviso
  assert.equal(a.fluxo.obterAviso(), null);
});

test('mesmo dia e mesmo valor nas duas abas: sem aviso', async () => {
  await preparar();
  const a = fluxoDaAba();
  await a.fluxo.abrir();
  a.fluxo.escolher(4);
  await B.gravarDados({ versao: 1, dias: { [D1]: { humor: 4 } } });
  assert.deepEqual(await a.fluxo.guardar(), { ok: true, aviso: null });
});

test('mesmo dia, 1ª tentativa em conflito: o aviso também aparece na repetição', async () => {
  await preparar();
  const a = fluxoDaAba();
  await a.fluxo.abrir();
  a.fluxo.escolher(5);
  let uma = true;
  a.ganchos.aposLer = async () => {
    if (!uma) return;
    uma = false;
    await B.gravarDados({ versao: 1, dias: { [D1]: { humor: 1 } } });
  };
  assert.deepEqual(await a.fluxo.guardar(), { ok: true, aviso: { tipo: 'outro-humor', nota: 1 } });
});

test('2ª tentativa também em conflito: "nao-guardou", a escolha continua e nada se perde', async () => {
  await preparar();
  const a = fluxoDaAba();
  await a.fluxo.abrir();
  a.fluxo.escolher(4);
  let n = 0;
  a.ganchos.aposLer = async () => { n++; await B.gravarDados({ versao: 1, dias: { [D2]: { humor: n } } }); };
  assert.deepEqual(await a.fluxo.guardar(), { ok: false, motivo: 'nao-guardou' });
  assert.deepEqual(a.fluxo.obterPendente(), { dia: D1, nota: 4 });
  assert.equal(a.contagem.aoCofreMudou, 0, 'a terapia continua aberta');
  assert.equal(A.estaAberto(), true);
  const disco = await lerDoDisco();
  assert.equal(disco.dias[D1], undefined, 'nada do dia dela foi gravado');
  assert.equal(disco.dias[D2].humor, 2, 'o que a outra aba gravou está intacto');
  // Tentar de novo (sem interferência) dá certo.
  a.ganchos.aposLer = null;
  assert.equal((await a.fluxo.guardar()).ok, true);
  assert.deepEqual((await lerDoDisco()).dias, { [D1]: { humor: 4 }, [D2]: { humor: 2 } });
});

test('dado ilegível ou de versão nova: o cartão fica desligado e NADA é sobrescrito', async () => {
  for (const estranho of [{ nota: 'qualquer coisa' }, { versao: 2, dias: {} }, { versao: 1, dias: [] }, { versao: 1 }]) {
    await preparar(estranho);
    const antes = falso.getItem(TERAPIA);
    const { fluxo } = fluxoDaAba();
    assert.deepEqual(await fluxo.abrir(), { ok: false, motivo: 'ilegivel' });
    assert.equal(fluxo.estaIlegivel(), true);
    assert.equal(fluxo.escolher(3), false);
    assert.deepEqual(await fluxo.guardar(), { ok: false, motivo: 'nada' });
    assert.deepEqual(await fluxo.tirar(), { ok: false, motivo: 'ilegivel' });
    assert.equal(falso.getItem(TERAPIA), antes, JSON.stringify(estranho));
  }
});

test('dado que vira ilegível DEPOIS de abrir (outra aba): guardar recusa e não grava', async () => {
  await preparar();
  const { fluxo } = fluxoDaAba();
  await fluxo.abrir();
  fluxo.escolher(3);
  await B.gravarDados({ versao: 7, dias: {} });
  const antes = falso.getItem(TERAPIA);
  assert.deepEqual(await fluxo.guardar(), { ok: false, motivo: 'ilegivel' });
  assert.equal(falso.getItem(TERAPIA), antes);
  assert.equal(fluxo.estaIlegivel(), true);
});

test('meia-noite: tela aberta antes, guardar depois grava no dia que estava na tela', async () => {
  await preparar();
  const a = fluxoDaAba({ dia: D1 });
  await a.fluxo.abrir();
  a.fluxo.escolher(3);
  a.relogio.dia = D2; // passou da meia-noite
  await a.fluxo.guardar();
  assert.deepEqual((await lerDoDisco()).dias, { [D1]: { humor: 3 } });
  // Ao desenhar de novo sem pendente, o dia é o novo.
  await a.fluxo.abrir();
  assert.equal(a.fluxo.obterDia(), D2);
  assert.equal(a.fluxo.obterGuardado(), null);
});

test('meia-noite com pendente: abrir de novo mantém o dia do pendente', async () => {
  await preparar();
  const a = fluxoDaAba({ dia: D1 });
  await a.fluxo.abrir();
  a.fluxo.escolher(2);
  a.relogio.dia = D2;
  await a.fluxo.abrir();
  assert.equal(a.fluxo.obterDia(), D1);
  assert.deepEqual(a.fluxo.obterPendente(), { dia: D1, nota: 2 });
});

test('tirar: some só o humor do dia; campos de outras histórias e outros dias ficam', async () => {
  await preparar({ versao: 1, extra: 'futuro', dias: { [D1]: { humor: 4, frase: 'x' }, [D2]: { humor: 2 } } });
  const a = fluxoDaAba({ dia: D1 });
  await a.fluxo.abrir();
  assert.equal(a.fluxo.obterGuardado(), 4);
  assert.deepEqual(await a.fluxo.tirar(), { ok: true });
  assert.equal(a.fluxo.obterGuardado(), null);
  assert.deepEqual(await lerDoDisco(), { versao: 1, extra: 'futuro', dias: { [D1]: { frase: 'x' }, [D2]: { humor: 2 } } });
  // Dia sem nenhum outro campo: a chave some.
  a.relogio.dia = D2;
  await a.fluxo.abrir();
  await a.fluxo.tirar();
  assert.deepEqual((await lerDoDisco()).dias, { [D1]: { frase: 'x' } });
});

test('tirar descarta também a marcação pendente do dia', async () => {
  await preparar();
  const a = fluxoDaAba();
  await a.fluxo.abrir();
  a.fluxo.escolher(4); await a.fluxo.guardar();
  a.fluxo.escolher(2);
  await a.fluxo.tirar();
  assert.equal(a.fluxo.obterPendente(), null);
  assert.equal(a.fluxo.obterGuardado(), null);
});

test('cofre mudou no meio (outra aba apagou e recriou): "trancou", a entrada tranca com "nao-guardado" e nada é gravado', async () => {
  await preparar();
  A.trancar();
  const ligado = {};
  ligado.fluxo = criarFluxoHumor({ cofre: A, hoje: () => D1, aoCofreMudou: () => ligado.entrada.trancarPorFora() });
  ligado.entrada = criarEntrada({
    cofre: A,
    obterPendente: ligado.fluxo.obterPendente,
    gravarPendente: ligado.fluxo.gravarPendente,
    aoDescartar: ligado.fluxo.descartar,
  });
  await ligado.entrada.entrar(PIN);
  await ligado.fluxo.abrir();
  ligado.fluxo.escolher(4);
  B.trancar(); B.apagarTerapia();
  await B.criarCofre({ pin: '905817', codigo: 'ZZZZZZZZZZZZZZZZZZZZZZZZ', dados: { cofre: 'novo' } });
  const textoNovo = falso.getItem(TERAPIA);
  assert.deepEqual(await ligado.fluxo.guardar(), { ok: false, motivo: 'trancou' });
  assert.equal(ligado.entrada.obterEstado(), 'trancada');
  assert.equal(ligado.entrada.obterRecado(), 'trancada-outra-aba');
  assert.equal(ligado.entrada.obterAvisoHumor(), 'nao-guardado');
  assert.equal(ligado.fluxo.obterPendente(), null, 'o pendente não sobrevive à chave');
  assert.equal(falso.getItem(TERAPIA), textoNovo);
});

test('cofre trancado: guardar vira "trancou" e chama aoCofreMudou uma vez, com o pendente ainda existindo', async () => {
  await preparar();
  const a = fluxoDaAba();
  await a.fluxo.abrir();
  a.fluxo.escolher(4);
  A.trancar();
  assert.deepEqual(await a.fluxo.guardar(), { ok: false, motivo: 'trancou' });
  assert.equal(a.contagem.aoCofreMudou, 1);
  assert.deepEqual(a.contagem.pendenteNoAviso, { dia: D1, nota: 4 });
});

test('trancar pela entrada com pendente grava (fluxo de verdade) e o aviso é "guardado"', async () => {
  await preparar();
  A.trancar();
  const a = fluxoDaAba();
  const entrada = criarEntrada({
    cofre: A,
    obterPendente: a.fluxo.obterPendente,
    gravarPendente: a.fluxo.gravarPendente,
    aoDescartar: a.fluxo.descartar,
  });
  await entrada.entrar(PIN);
  await a.fluxo.abrir();
  a.fluxo.escolher(5);
  assert.deepEqual(await entrada.trancarAgora(), { ok: true });
  assert.equal(entrada.obterAvisoHumor(), 'guardado');
  assert.equal(a.fluxo.obterPendente(), null);
  assert.equal((await lerDoDisco()).dias[D1].humor, 5);
});

test('esconder o app durante "Guardar": a fila não grava duas vezes e o resultado é "guardado"', async () => {
  await preparar();
  A.trancar();
  const a = fluxoDaAba();
  const entrada = criarEntrada({
    cofre: A,
    obterPendente: a.fluxo.obterPendente,
    gravarPendente: a.fluxo.gravarPendente,
    aoDescartar: a.fluxo.descartar,
  });
  await entrada.entrar(PIN);
  await a.fluxo.abrir();
  a.fluxo.escolher(3);
  const guardando = a.fluxo.guardar(); // sem await: ainda gravando
  await entrada.aoEsconder();
  const r = await guardando;
  assert.equal(r.ok, true);
  assert.equal(entrada.obterAvisoHumor(), 'guardado');
  assert.equal(a.contagem.gravarDados, 1, 'uma gravação só');
  assert.equal(A.estaAberto(), false);
  assert.equal((await (async () => { await B.abrirComPin(PIN); return B.lerDados(); })()).dias[D1].humor, 3);
});

test('trancar no meio do guardar: a operação que termina depois não mexe no estado (geração)', async () => {
  await preparar();
  const a = fluxoDaAba();
  await a.fluxo.abrir();
  a.fluxo.escolher(4);
  const guardando = a.fluxo.guardar();
  a.fluxo.descartar(); // trancou
  await guardando;
  assert.equal(a.fluxo.obterGuardado(), null);
  assert.equal(a.fluxo.obterPendente(), null);
  assert.equal(a.fluxo.obterDia(), null);
  assert.equal(a.fluxo.estaCarregado(), false);
});

test('duas operações seguidas rodam uma de cada vez (sem conflito-gravacao do cofre)', async () => {
  await preparar();
  const a = fluxoDaAba();
  await a.fluxo.abrir();
  a.fluxo.escolher(4);
  const p1 = a.fluxo.guardar();
  const p2 = a.fluxo.tirar();
  const [r1, r2] = await Promise.all([p1, p2]);
  assert.equal(r1.ok, true);
  assert.equal(r2.ok, true);
  assert.deepEqual(await lerDoDisco(), { versao: 1, dias: {} });
});

test('nada em texto aberto: o localStorage só tem o envelope cifrado e não existe sessionStorage/URL do humor', async () => {
  await preparar();
  const a = fluxoDaAba();
  await a.fluxo.abrir();
  a.fluxo.escolher(4);
  // Com o pendente em memória, nada foi escrito além do cofre.
  const aposEscolher = [...falso.memoria.entries()];
  for (const [chave, valor] of aposEscolher) {
    assert.ok(chave.startsWith('minhaRotina:terapia'), chave);
    assert.equal(valor.includes(D1), false);
    assert.equal(valor.includes('humor'), false);
  }
  await a.fluxo.guardar();
  for (const [chave, valor] of falso.memoria.entries()) {
    assert.ok(chave.startsWith('minhaRotina:terapia'), chave);
    assert.equal(valor.includes(D1), false, 'o dia não aparece em texto aberto');
    assert.equal(valor.includes('humor'), false, 'a palavra humor não aparece em texto aberto');
  }
  assert.equal(typeof globalThis.sessionStorage, 'undefined');
});

test('limite de tamanho: quando não cabe, "nao-guardou", nada é apagado e a marcação continua', async () => {
  await preparar({ versao: 1, dias: {}, enchimento: '' });
  // Enche o cofre até quase o limite (2 MB do envelope): acha o maior enchimento que ainda cabe.
  let baixo = 1_000_000;
  let alto = 1_700_000;
  while (alto - baixo > 20) {
    const meio = Math.floor((baixo + alto) / 2);
    try {
      await B.gravarDados({ versao: 1, dias: {}, enchimento: 'x'.repeat(meio) });
      baixo = meio;
    } catch { alto = meio; }
  }
  await B.gravarDados({ versao: 1, dias: {}, enchimento: 'x'.repeat(baixo) });
  const a = fluxoDaAba();
  await a.fluxo.abrir();
  // Uma nota de humor acrescenta ~40 caracteres; sobra pouco, então escolhemos um dia que estoura
  // preenchendo mais um pouco o enchimento ate o limite exato.
  let n = baixo;
  for (;;) {
    try { await B.gravarDados({ versao: 1, dias: {}, enchimento: 'x'.repeat(n + 3) }); n += 3; } catch { break; }
  }
  const antes = falso.getItem(TERAPIA);
  a.fluxo.escolher(4);
  const r = await a.fluxo.guardar();
  assert.deepEqual(r, { ok: false, motivo: 'nao-guardou' });
  assert.equal(falso.getItem(TERAPIA), antes, 'nada foi apagado nem trocado');
  assert.deepEqual(a.fluxo.obterPendente(), { dia: D1, nota: 4 });
  assert.equal(A.estaAberto(), true, 'a terapia continua aberta');
}, { timeout: 60000 });
