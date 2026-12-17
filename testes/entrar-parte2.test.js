// Testes da PARTE 2 de "Entrar na aba Terapia com o PIN" (E2-F2-H2): espera depois de erros
// e trancar por tempo, juntos no fluxo-entrar.js. Sem DOM. Usam o cofre de verdade (poucas
// iterações) e cofres de mentira, com relógio falso (ninguém espera de verdade).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { instalarLocalStorageFalso } from './auxiliar.js';
import { criarRelogioFalso } from './auxiliar-tempo.js';

const falso = instalarLocalStorageFalso();
const cofre = await import('../app/js/terapia/cofre.js');
const { criarEntrada, MENSAGENS_ENTRAR, textoTentativas, textoEspera } = await import('../app/js/terapia/fluxo-entrar.js');
const { criarFreio, CHAVE_FREIO } = await import('../app/js/terapia/freio.js');
const { TEMPO_FORA_MS, TEMPO_PARADA_MS } = await import('../app/js/terapia/bloqueio-tempo.js');
cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });

const PIN = '482916';
const ERRADO = '000001';
const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXY2';

async function cofreNovo() {
  falso.memoria.clear();
  cofre.trancar();
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: { nota: 'inicial' } });
  cofre.trancar();
}

// Cofre de verdade, mas contando quantas vezes abrirComPin foi chamado.
function cofreContado() {
  const c = { abrir: 0 };
  return {
    c,
    abrirComPin: (pin) => { c.abrir++; return cofre.abrirComPin(pin); },
    trancar: () => cofre.trancar(),
    gravarDados: (d) => cofre.gravarDados(d),
  };
}

// Entrada com freio e relógio falsos, sobre o localStorage falso (que "sobrevive" a um recarregar).
function montar({ cofreUsado = cofre, obterPendente } = {}) {
  const rel = criarRelogioFalso();
  const freio = criarFreio({ armazenamento: falso, agora: rel.agora });
  const sozinha = [];
  const e = criarEntrada({
    cofre: cofreUsado, freio, obterPendente,
    relogio: { agora: rel.agora, agendar: rel.agendar, cancelar: rel.cancelar },
    aoTrancarSozinha: () => sozinha.push('redesenhar'),
  });
  return { e, rel, freio, sozinha };
}
const erroCofre = (codigo) => Object.assign(new Error('detalhe secreto'), { name: 'ErroCofre', codigo });

// ---------- Freio ligado à entrada ----------

test('cofre de verdade: errar 5 vezes bloqueia; esperar (relógio falso) e acertar abre e zera', async () => {
  await cofreNovo();
  const k = cofreContado();
  const { e, rel } = montar({ cofreUsado: k });
  for (let i = 0; i < 5; i++) assert.deepEqual(await e.entrar(ERRADO), { ok: false, motivo: 'incorreto' });
  assert.equal(k.c.abrir, 5);
  // Durante a espera, nem o PIN certo chama o cofre.
  assert.deepEqual(await e.entrar(PIN), { ok: false, motivo: 'espera', segundos: 30 });
  rel.pular(10 * 1000);
  assert.deepEqual(await e.entrar(PIN), { ok: false, motivo: 'espera', segundos: 20 });
  assert.equal(k.c.abrir, 5, 'abrirComPin não pode ser chamado durante a espera');
  assert.equal(cofre.estaAberto(), false);
  rel.pular(20 * 1000);
  assert.deepEqual(await e.entrar(PIN), { ok: true });
  assert.equal(cofre.estaAberto(), true);
  // Acertar zerou: a chave do freio sumiu.
  assert.equal(falso.memoria.has(CHAVE_FREIO), false);
  cofre.trancar();
});

test('recarregar durante a espera mantém a espera (entrada nova, mesmo armazenamento)', async () => {
  await cofreNovo();
  const a = montar();
  for (let i = 0; i < 5; i++) await a.e.entrar(ERRADO);
  a.rel.pular(7 * 1000);
  // "Recarregar": tudo novo (entrada, freio), só o armazenamento continua.
  const b = montar();
  b.rel.pular(7 * 1000 + 0); // o relógio novo começa na mesma hora inicial; andamos o mesmo tempo
  const v = b.e.verEspera();
  assert.equal(v.ok, false);
  assert.ok(v.segundos > 0 && v.segundos <= 30);
});

test('as esperas crescem a cada 5 erros e o aviso de tentativas aparece só no 3º e 4º', async () => {
  await cofreNovo();
  const { e, rel } = montar();
  const faltas = [];
  for (let i = 0; i < 5; i++) { await e.entrar(ERRADO); faltas.push(e.tentativasRestantes()); }
  assert.deepEqual(faltas, [null, null, 2, 1, null]);
  assert.equal(e.verEspera().segundos, 30);
  rel.pular(30 * 1000);
  for (let i = 0; i < 5; i++) await e.entrar(ERRADO);
  assert.equal(e.verEspera().segundos, 60);
  // Os textos são os do design.
  assert.equal(textoTentativas(2), 'Mais 2 tentativas antes de esperar.');
  assert.equal(textoTentativas(1), 'Mais 1 tentativa antes de esperar.');
  assert.equal(textoEspera('0:30'), 'Muitas tentativas. Tente de novo em 0:30.');
  assert.equal(MENSAGENS_ENTRAR['espera-fim'], 'Pode tentar de novo.');
});

test('só "segredo-errado" conta como erro: cofre quebrado, TypeError e outros NÃO contam', async () => {
  for (const erro of [erroCofre('cofre-quebrado'), erroCofre('envelope-invalido'), new TypeError('x'), new Error('y')]) {
    falso.memoria.clear();
    const c = { abrirComPin: async () => { throw erro; }, trancar() {}, gravarDados: async () => {} };
    const { e } = montar({ cofreUsado: c });
    for (let i = 0; i < 12; i++) assert.equal((await e.entrar(PIN)).motivo, 'inesperado');
    assert.deepEqual(e.verEspera(), { ok: true }, 'nenhuma espera por erro inesperado');
    assert.equal(falso.memoria.has(CHAVE_FREIO), false, 'nada gravado no freio');
  }
});

test('cofre quebrado DE VERDADE não conta no freio e a tela de quebrado não tem campo de PIN', async () => {
  await cofreNovo();
  falso.setItem(cofre.CHAVE_TERAPIA, 'lixo que não é envelope');
  assert.notEqual(cofre.estadoDoCofre(), 'ok');
  const { e } = montar();
  for (let i = 0; i < 7; i++) assert.equal((await e.entrar(PIN)).motivo, 'inesperado');
  assert.deepEqual(e.verEspera(), { ok: true });
  assert.equal(falso.memoria.has(CHAVE_FREIO), false);
  // Na tela, o cofre quebrado desenha só um texto fixo: nada de campo de PIN nem "Esqueci o PIN".
  const fonte = readFileSync(new URL('../app/js/telas/terapia.js', import.meta.url), 'utf8');
  const quebrada = fonte.slice(fonte.indexOf('function desenharQuebrada'), fonte.indexOf('// 2. Como funciona'));
  assert.ok(quebrada.includes('Não foi possível ler os dados da terapia neste aparelho. Nada foi apagado.'));
  assert.ok(!/criarCampoPin|Esqueci|input/.test(quebrada));
  falso.memoria.clear();
});

test('formato inválido durante a espera também não chega ao cofre', async () => {
  await cofreNovo();
  const k = cofreContado();
  const { e } = montar({ cofreUsado: k });
  for (let i = 0; i < 5; i++) await e.entrar(ERRADO);
  const antes = k.c.abrir;
  for (const pin of [PIN, '12', 'abcdef', undefined]) assert.equal((await e.entrar(pin)).motivo, 'espera');
  assert.equal(k.c.abrir, antes);
});

// ---------- Trancar por tempo ----------

async function abrirEntrada(opcoes) {
  await cofreNovo();
  const m = montar(opcoes);
  assert.deepEqual(await m.e.entrar(PIN), { ok: true });
  return m;
}

test('esconder e voltar antes de 1 min: a chave continua e NÃO pede o PIN (D55)', async () => {
  const { e, rel } = await abrirEntrada();
  await e.afastar();
  assert.equal(e.obterEstado(), 'afastada'); // fora da tela
  assert.equal(cofre.estaAberto(), true);   // a chave segue viva
  rel.pular(TEMPO_FORA_MS - 1);
  e.voltar();
  assert.equal(e.obterEstado(), 'aberta');
  assert.equal(cofre.estaAberto(), true);
  assert.deepEqual(await cofre.lerDados(), { nota: 'inicial' });
  cofre.trancar();
});

test('voltar com 1 min ou mais tranca antes de mostrar qualquer coisa, com a faixa de trancada', async () => {
  const { e, rel } = await abrirEntrada();
  await e.afastar();
  rel.pular(TEMPO_FORA_MS);
  e.voltar();
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(e.obterRecado(), 'trancada');
  assert.equal(cofre.estaAberto(), false);
  await assert.rejects(() => cofre.lerDados());
  assert.equal(MENSAGENS_ENTRAR.trancada, 'A terapia foi trancada.');
  assert.equal(MENSAGENS_ENTRAR['trancada-apoio'],
    'Ela tranca sozinha depois de um tempo sem usar ou quando você fica um tempo fora do app. Digite o PIN para entrar.');
});

test('fora: o cronômetro tranca sozinho com 1 min, avisa a tela e não deixa cronômetro vivo', async () => {
  const { e, rel, sozinha } = await abrirEntrada();
  await e.afastar();
  rel.passar(TEMPO_FORA_MS - 1);
  assert.equal(cofre.estaAberto(), true);
  rel.passar(1);
  await new Promise((r) => setImmediate(r)); // a gravação antes de trancar termina
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(cofre.estaAberto(), false);
  assert.deepEqual(sozinha, ['redesenhar']);
  assert.equal(rel.pendentes(), 0);
});

test('10 min parada tranca sozinha; um toque no meio reinicia a contagem', async () => {
  const { e, rel, sozinha } = await abrirEntrada();
  rel.passar(TEMPO_PARADA_MS - 1000);
  e.tocou();
  rel.passar(TEMPO_PARADA_MS - 1000);
  assert.equal(e.obterEstado(), 'aberta');
  rel.passar(1000);
  await new Promise((r) => setImmediate(r));
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(e.obterRecado(), 'trancada');
  assert.equal(cofre.estaAberto(), false);
  assert.deepEqual(sozinha, ['redesenhar']);
  assert.equal(rel.pendentes(), 0);
});

test('relógio para trás tranca: ao voltar e no toque', async () => {
  let m = await abrirEntrada();
  await m.e.afastar();
  m.rel.pular(-3600 * 1000);
  m.e.voltar();
  assert.equal(m.e.obterEstado(), 'trancada');
  assert.equal(cofre.estaAberto(), false);

  m = await abrirEntrada();
  m.rel.passar(2000);
  m.e.tocou();
  m.rel.pular(-5000);
  m.e.tocou();
  await new Promise((r) => setImmediate(r));
  assert.equal(m.e.obterEstado(), 'trancada');
  assert.equal(cofre.estaAberto(), false);
});

test('app congelado (hora pulou, nenhum cronômetro tocou): o toque seguinte tranca', async () => {
  const { e, rel } = await abrirEntrada();
  rel.pular(TEMPO_PARADA_MS + 1000);
  e.tocou();
  await new Promise((r) => setImmediate(r));
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(cofre.estaAberto(), false);
});

test('esconder grava o que estava pendente antes; se a gravação falhar, tranca de vez e avisa', async () => {
  let pendente = { nota: 'minha anotação' };
  let m = await abrirEntrada({ obterPendente: () => pendente });
  await m.e.afastar();
  assert.equal(m.e.obterEstado(), 'afastada');
  assert.deepEqual(await cofre.lerDados(), { nota: 'minha anotação' }); // foi gravado, com a chave viva
  cofre.trancar();

  // Falha ao salvar (dado que o cofre recusa): tranca e o recado diz que pode não ter salvo.
  pendente = 'isto não é um objeto';
  m = await abrirEntrada({ obterPendente: () => pendente });
  await m.e.afastar();
  assert.equal(m.e.obterEstado(), 'trancada');
  assert.equal(m.e.obterRecado(), 'trancada-sem-salvar');
  assert.equal(cofre.estaAberto(), false);
});

test('trancar por tempo também salva antes de descartar a chave', async () => {
  const pendente = { nota: 'salva pelo tempo' };
  const { e, rel } = await abrirEntrada({ obterPendente: () => pendente });
  rel.passar(TEMPO_PARADA_MS);
  await new Promise((r) => setTimeout(r, 20)); // gravação de verdade (cifra) termina
  assert.equal(e.obterEstado(), 'trancada');
  await cofre.abrirComPin(PIN);
  assert.deepEqual(await cofre.lerDados(), { nota: 'salva pelo tempo' });
  cofre.trancar();
});

test('voltar no meio da gravação (antes de terminar de sair) também confere a hora', async () => {
  const { e, rel } = await abrirEntrada();
  const saindo = e.afastar();
  rel.pular(TEMPO_FORA_MS + 5);
  e.voltar(); // chegou antes de a gravação terminar
  await saindo;
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(cofre.estaAberto(), false);
});

test('"Trancar agora", pageshow e pagehide limpam o cronômetro; recarregar sempre começa trancada', async () => {
  let m = await abrirEntrada();
  assert.deepEqual(await m.e.trancarAgora(), { ok: true });
  assert.equal(m.rel.pendentes(), 0);

  m = await abrirEntrada();
  await m.e.aoEsconder(); // pagehide
  assert.equal(m.rel.pendentes(), 0);
  assert.equal(cofre.estaAberto(), false);

  m = await abrirEntrada();
  await m.e.afastar();
  m.e.trancarJa(); // pageshow vindo do cache
  assert.equal(m.rel.pendentes(), 0);
  assert.equal(cofre.estaAberto(), false);

  // "Recarregar": uma entrada nova nunca nasce aberta (a chave só existe na memória).
  await cofreNovo();
  assert.equal(montar().e.obterEstado(), 'trancada');
  assert.equal(cofre.estaAberto(), false);
});

test('o temporizador de tempo não guarda nem expõe nada da terapia', () => {
  const fonte = readFileSync(new URL('../app/js/terapia/bloqueio-tempo.js', import.meta.url), 'utf8')
    .split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
  assert.ok(!/console|localStorage|sessionStorage|pin|dados|cofre/i.test(fonte), 'só horas, nada de PIN, dados ou cofre');
});

// ---------- Flag "voltou no meio" não pode ficar presa ----------

// Cofre de verdade, mas a gravação só termina quando o teste manda (para controlar o "meio").
function cofreSegurado() {
  const g = { segurar: false, soltar: [] };
  return {
    g,
    abrirComPin: (pin) => cofre.abrirComPin(pin),
    trancar: () => cofre.trancar(),
    gravarDados: (d) => (g.segurar
      ? new Promise((ok) => g.soltar.push(() => ok(cofre.gravarDados(d))))
      : cofre.gravarDados(d)),
  };
}
const soltarTudo = (g) => { g.segurar = false; g.soltar.splice(0).forEach((f) => f()); };

test('o cronômetro de 1 min tranca durante a gravação e o voltar() chega no meio: a flag não vaza', async () => {
  await cofreNovo();
  const k = cofreSegurado();
  const m = montar({ cofreUsado: k, obterPendente: () => ({ nota: 'x' }) });
  assert.deepEqual(await m.e.entrar(PIN), { ok: true });
  await m.e.afastar();
  assert.equal(m.e.obterEstado(), 'afastada');
  k.g.segurar = true;
  m.rel.passar(TEMPO_FORA_MS);          // o cronômetro dispara: 'trancando', gravando
  assert.equal(m.e.obterEstado(), 'trancando');
  m.e.voltar();                         // chegou no meio da gravação (liga a flag)
  k.g.segurar = false;
  soltarTudo(k.g);
  for (let i = 0; i < 200 && m.e.obterEstado() === 'trancando'; i++) await new Promise((r) => setTimeout(r, 5));
  assert.equal(m.e.obterEstado(), 'trancada');
  // Entra de novo, sai e volta com menos de 1 min: a flag velha não pode reabrir sozinha.
  assert.deepEqual(await m.e.entrar(PIN), { ok: true });
  await m.e.afastar();
  assert.equal(m.e.obterEstado(), 'afastada', 'sem flag velha, continua afastada até ela voltar');
  m.rel.passar(TEMPO_FORA_MS);          // a regra de 1 min fora continua valendo
  for (let i = 0; i < 200 && m.e.obterEstado() === 'trancando'; i++) await new Promise((r) => setTimeout(r, 5));
  assert.equal(m.e.obterEstado(), 'trancada');
  assert.equal(cofre.estaAberto(), false);
});

test('o cronômetro vence durante a gravação do afastar() e o voltar() chega no meio: tranca e não vaza', async () => {
  await cofreNovo();
  const k = cofreSegurado();
  const m = montar({ cofreUsado: k, obterPendente: () => ({ nota: 'y' }) });
  assert.deepEqual(await m.e.entrar(PIN), { ok: true });
  k.g.segurar = true;
  const saindo = m.e.afastar();
  m.rel.passar(TEMPO_FORA_MS);          // vence durante a gravação
  m.e.voltar();                         // e o voltar chega no meio
  soltarTudo(k.g);
  await saindo;
  assert.equal(m.e.obterEstado(), 'trancada');
  assert.deepEqual(await m.e.entrar(PIN), { ok: true });
  await m.e.afastar();
  assert.equal(m.e.obterEstado(), 'afastada', 'a flag velha não reabre a terapia');
  m.e.trancarJa();
});
