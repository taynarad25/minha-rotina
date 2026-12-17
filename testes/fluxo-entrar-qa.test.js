// Testes extras do QA para "Entrar na aba Terapia com o PIN" (E2-F2-H2, parte 1), sem tela.
// Só dados fictícios. Cobrem: mensagens que nunca vazam, cofre quebrado de verdade, sequências
// de entrar/trancar, esconder durante "abrindo" e "trancando" e a guarda do Voltar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso, TERAPIA } from './auxiliar.js';
import { criarGuardaVoltar } from '../app/js/terapia/guarda-voltar.js';

const falso = instalarLocalStorageFalso();
const cofre = await import('../app/js/terapia/cofre.js');
const { criarEntrada, MENSAGENS_ENTRAR } = await import('../app/js/terapia/fluxo-entrar.js');
cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });

const PIN = '482916';
const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXY2';

async function cofreNovo() {
  falso.memoria.clear();
  cofre.trancar();
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: { nota: 'inicial' } });
  cofre.trancar();
}
function cofreFalso(abrir) {
  const chamadas = { abrir: 0, trancar: 0, gravar: [] };
  return {
    chamadas,
    abrirComPin: async (pin) => { chamadas.abrir++; return abrir(pin); },
    trancar: () => { chamadas.trancar++; },
    gravarDados: async (d) => { chamadas.gravar.push(d); },
  };
}

test('resultado de PIN errado e de erro inesperado só tem "ok" e "motivo" (nunca texto de erro)', async () => {
  await cofreNovo();
  const e = criarEntrada({ cofre });
  const errado = await e.entrar('000001');
  assert.deepEqual(Object.keys(errado).sort(), ['motivo', 'ok']);
  const c = cofreFalso(async () => { throw Object.assign(new TypeError('segredo ' + PIN + ' ' + CODIGO), { stack: 'pilha ' + PIN }); });
  const e2 = criarEntrada({ cofre: c });
  const inesperado = await e2.entrar(PIN);
  assert.deepEqual(Object.keys(inesperado).sort(), ['motivo', 'ok']);
  for (const texto of [JSON.stringify(errado), JSON.stringify(inesperado), ...Object.values(MENSAGENS_ENTRAR)]) {
    assert.equal(texto.includes(PIN), false);
    assert.equal(texto.includes(CODIGO), false);
  }
  assert.equal(MENSAGENS_ENTRAR.incorreto, 'PIN incorreto. Tente de novo.');
  assert.equal(MENSAGENS_ENTRAR.inesperado, 'Não foi possível abrir agora. Tente de novo.');
});

test('cofre quebrado DE VERDADE: vira "inesperado" (nunca "incorreto"), não conta no freio e nada é apagado', async () => {
  await cofreNovo();
  const lixo = '{"isto":"nao e um envelope"}';
  falso.memoria.set(TERAPIA, lixo);
  const eventos = [];
  const freio = { podeTentar: () => ({ ok: true }), aoErrar: () => eventos.push('erro'), aoAcertar: () => eventos.push('acerto') };
  const e = criarEntrada({ cofre, freio });
  for (let i = 0; i < 3; i++) {
    const r = await e.entrar(PIN);
    assert.deepEqual(r, { ok: false, motivo: 'inesperado' });
  }
  assert.deepEqual(eventos, []);          // nem erro nem acerto
  assert.equal(falso.memoria.get(TERAPIA), lixo); // nada apagado nem sobrescrito
  assert.equal(e.obterEstado(), 'trancada');
  // Texto ilegível (não é JSON) também.
  falso.memoria.set(TERAPIA, '<<<');
  assert.equal((await e.entrar(PIN)).motivo, 'inesperado');
  assert.equal(falso.memoria.get(TERAPIA), '<<<');
});

test('PIN certo seguido de errado: o segundo não entra, o cofre continua aberto só pelo primeiro', async () => {
  await cofreNovo();
  const e = criarEntrada({ cofre });
  assert.equal((await e.entrar(PIN)).ok, true);
  // Já aberta: qualquer PIN (certo ou errado) é recusado como "ocupado" e não mexe no cofre.
  assert.deepEqual(await e.entrar('000001'), { ok: false, motivo: 'ocupado' });
  assert.equal(e.obterEstado(), 'aberta');
  assert.equal(cofre.estaAberto(), true);
  await e.trancarAgora();
  // Depois de trancar, errado, certo, errado, certo: cada um se comporta sozinho.
  const seq = [];
  for (const p of ['000001', PIN]) {
    seq.push((await e.entrar(p)).ok);
    if (e.obterEstado() === 'aberta') await e.trancarAgora();
  }
  assert.deepEqual(seq, [false, true]);
  assert.equal(cofre.estaAberto(), false);
});

test('trancar duas vezes: a segunda não faz nada e não dá erro', async () => {
  await cofreNovo();
  const e = criarEntrada({ cofre, obterPendente: () => ({ nota: 'x' }) });
  await e.entrar(PIN);
  assert.equal((await e.trancarAgora()).ok, true);
  assert.deepEqual(await e.trancarAgora(), { ok: false, motivo: 'ocupado' });
  e.trancarMesmoAssim();
  await e.aoEsconder();
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(e.obterRecado(), null);   // o recado não aparece sem motivo
  cofre.trancar(); cofre.trancar();      // o cofre também aguenta trancar repetido
  assert.equal(cofre.estaAberto(), false);
  // Duas chamadas ao mesmo tempo de "Trancar agora": só uma grava e tranca.
  const c = cofreFalso(async () => {});
  const e2 = criarEntrada({ cofre: c, obterPendente: () => ({ y: 1 }) });
  await e2.entrar(PIN);
  const [a, b] = await Promise.all([e2.trancarAgora(), e2.trancarAgora()]);
  assert.equal(a.ok, true);
  assert.equal(b.ok, false);
  assert.equal(c.chamadas.trancar, 1);
  assert.equal(c.chamadas.gravar.length, 1);
});

test('entrar com o cofre já aberto: recusa sem chamar o cofre de novo', async () => {
  await cofreNovo();
  await cofre.abrirComPin(PIN);            // aberto por fora (por exemplo, outra tela)
  const c = cofreFalso(async () => {});
  const e = criarEntrada({ cofre: c });
  await e.entrar(PIN);
  assert.equal(c.chamadas.abrir, 1);
  assert.deepEqual(await e.entrar(PIN), { ok: false, motivo: 'ocupado' });
  assert.equal(c.chamadas.abrir, 1);
  cofre.trancar();
});

test('clique duplo com PIN errado: um só pedido ao cofre; depois do erro dá para tentar de novo', async () => {
  let n = 0;
  let falhar;
  const c = cofreFalso(() => new Promise((_, no) => { n++; falhar = no; }));
  const e = criarEntrada({ cofre: c });
  const a = e.entrar('000001');
  const b = await e.entrar('000001');
  assert.equal(b.motivo, 'ocupado');
  falhar(Object.assign(new Error('x'), { name: 'ErroCofre', codigo: 'segredo-errado' }));
  assert.equal((await a).motivo, 'incorreto');
  assert.equal(e.estaOcupada(), false);
  assert.equal(n, 1);
  const outra = e.entrar('000001');
  assert.equal(e.obterEstado(), 'abrindo');
  falhar(Object.assign(new Error('x'), { name: 'ErroCofre', codigo: 'segredo-errado' }));
  assert.equal((await outra).motivo, 'incorreto');
});

test('esconder durante "trancando": entrar() responde "ocupado", nada abre, e termina trancada', async () => {
  let liberar;
  const c = cofreFalso(async () => {});
  c.gravarDados = () => new Promise((ok) => { liberar = ok; });
  const e = criarEntrada({ cofre: c, obterPendente: () => ({ x: 1 }) });
  await e.entrar(PIN);
  const esc = e.aoEsconder();
  assert.equal(e.obterEstado(), 'trancando');
  assert.deepEqual(await e.entrar(PIN), { ok: false, motivo: 'ocupado' });
  assert.equal(c.chamadas.abrir, 1);
  // Esconder de novo e trancarJa no meio não duplicam o trancar nem deixam aberta.
  await e.aoEsconder();
  liberar();
  await esc;
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(e.estaAberta(), false);
  assert.ok(c.chamadas.trancar >= 1);
});

test('esconder durante "abrindo" com PIN ERRADO: volta a trancada, sem recado de aberta', async () => {
  let falhar;
  const c = cofreFalso(() => new Promise((_, no) => { falhar = no; }));
  const e = criarEntrada({ cofre: c });
  const a = e.entrar('000001');
  await e.aoEsconder();
  falhar(Object.assign(new Error('x'), { name: 'ErroCofre', codigo: 'segredo-errado' }));
  assert.equal((await a).motivo, 'incorreto');
  assert.equal(e.obterEstado(), 'trancada');
  // E a próxima tentativa certa NÃO é tratada como "escondida" por engano.
  c.abrirComPin = async () => {};
  assert.equal((await e.entrar(PIN)).ok, true);
  assert.equal(e.obterEstado(), 'aberta');
});

test('esconder o app com cofre de verdade: depois, ler e gravar falham e o envelope não tem texto aberto', async () => {
  await cofreNovo();
  const e = criarEntrada({ cofre, obterPendente: () => ({ nota: 'texto-fictício-qa' }) });
  await e.entrar(PIN);
  await e.aoEsconder();
  await assert.rejects(() => cofre.lerDados(), { codigo: 'cofre-trancado' });
  assert.equal(falso.memoria.get(TERAPIA).includes('texto-fictício-qa'), false);
  await e.entrar(PIN);
  assert.deepEqual(await cofre.lerDados(), { nota: 'texto-fictício-qa' });
  cofre.trancar();
});

// ---------- Guarda do Voltar: sequências ----------

function historicoFalso() {
  const h = { pilha: [null], ouvinte: null };
  h.pushState = (estado) => { h.pilha.push(estado); };
  h.back = () => { h.pilha.pop(); h.fila = (h.fila || 0) + 1; };
  h.disparar = () => { h.fila = Math.max(0, (h.fila || 0) - 1); h.ouvinte(); };
  return h;
}
function montarGuarda() {
  const h = historicoFalso();
  const avisos = [];
  const g = criarGuardaVoltar({ historico: h, aoVoltar: () => avisos.push('voltou') });
  h.ouvinte = () => g.aoPopstate();
  // Gesto de voltar do usuário: gasta a entrada e dispara o popstate.
  h.apertarVoltar = () => { h.pilha.pop(); h.ouvinte(); };
  return { h, g, avisos };
}

test('guarda: Voltar, Voltar, sair, recomeçar (ligar de novo depois do popstate do desligar)', () => {
  const { h, g, avisos } = montarGuarda();
  g.ligar();
  h.apertarVoltar();                 // abre a pergunta
  h.apertarVoltar();                 // Voltar com a pergunta aberta
  assert.equal(avisos.length, 2);
  assert.equal(h.pilha.length, 2);
  g.desligar(); h.disparar();        // "Sair": tira a entrada e o navegador avisa
  assert.equal(h.pilha.length, 1);
  assert.equal(g.estaAtiva(), false);
  h.ouvinte();                       // popstate solto sem guarda: ignorado
  assert.equal(avisos.length, 2);
  g.ligar();                         // recomeçou: novo código na tela
  assert.equal(h.pilha.length, 2);
  h.apertarVoltar();
  assert.equal(avisos.length, 3);    // volta a perguntar
  assert.equal(h.pilha.length, 2);   // e continua só uma entrada: nunca sai da aba
});

test('guarda: nunca acumula mais de uma entrada, mesmo com muitos Voltar e ligar repetido', () => {
  const { h, g } = montarGuarda();
  for (let i = 0; i < 10; i++) { g.ligar(); h.apertarVoltar(); g.ligar(); }
  assert.equal(h.pilha.length, 2);
  g.desligar(); h.disparar();
  assert.equal(h.pilha.length, 1);
});
