// E2-F2-H7: trancar a outra aba na hora pelo evento "storage" (D77).
// Duas abas simuladas: duas cópias do cofre (?aba=A / ?aba=B) sobre o MESMO localStorage falso.
// O evento "storage" só chega nas OUTRAS abas; aqui o teste o dispara à mão na aba que "não gravou".
// Dados FICTÍCIOS.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { instalarLocalStorageFalso, TERAPIA } from './auxiliar.js';

const falso = instalarLocalStorageFalso();
// Um "window" mínimo: guarda os ouvintes do evento storage (cada aba usa o seu, trocando o alvo).
const ouvintes = new Set();
globalThis.addEventListener = (t, f) => { if (t === 'storage') ouvintes.add(f); };
globalThis.removeEventListener = (t, f) => { if (t === 'storage') ouvintes.delete(f); };
const dispara = (key) => [...ouvintes].forEach((f) => f({ key }));

const A = await import('../app/js/terapia/cofre.js?aba=A');
const B = await import('../app/js/terapia/cofre.js?aba=B');
const { CHAVE_FREIO } = await import('../app/js/terapia/freio.js');
const { montarCopiaDaTerapia } = await import('../app/js/terapia/copia.js');
const { criarEntrada } = await import('../app/js/terapia/fluxo-entrar.js');

A.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });
B.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });
const PIN = '482916';
const PIN2 = '905817';
const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXY2';

// A aba que RECEBE o aviso é a B (a A é a que mexe). Devolve quantas vezes B avisou a tela.
async function preparar() {
  falso.memoria.clear(); ouvintes.clear(); A.trancar(); B.trancar();
  await A.criarCofre({ pin: PIN, codigo: CODIGO, dados: { nota: 'texto fictício' } });
  await B.abrirComPin(PIN);
  const avisos = { n: 0 };
  B.aoMudarPorFora(() => { avisos.n++; });
  return avisos;
}

test('apagar o cofre em outra aba tranca esta aba na hora, sem apagar nada', async () => {
  const avisos = await preparar();
  falso.memoria.delete(TERAPIA);
  dispara(TERAPIA);
  assert.equal(B.estaAberto(), false);
  assert.equal(avisos.n, 1);
});

test('limpar tudo (key null), trocar o PIN e restaurar por fora tambem trancam', async () => {
  let avisos = await preparar();
  falso.memoria.clear();
  dispara(null);
  assert.equal(B.estaAberto(), false); assert.equal(avisos.n, 1);

  avisos = await preparar();
  await A.trocarPin(PIN, PIN2);
  dispara(TERAPIA);
  assert.equal(B.estaAberto(), false); assert.equal(avisos.n, 1);

  avisos = await preparar();
  falso.setItem(TERAPIA, 'lixo ilegivel');
  dispara(TERAPIA);
  assert.equal(B.estaAberto(), false); assert.equal(avisos.n, 1);
  assert.equal(falso.getItem(TERAPIA), 'lixo ilegivel', 'tranca sem apagar nem consertar nada');
});

test('so os dados mudaram (mesma chave): NAO tranca (D69)', async () => {
  const avisos = await preparar();
  await A.gravarDados({ nota: 'outra' });
  dispara(TERAPIA);
  assert.equal(B.estaAberto(), true);
  assert.equal(avisos.n, 0);
});

test('mudar a chave do freio ou outra chave NAO tranca', async () => {
  const avisos = await preparar();
  falso.memoria.delete(TERAPIA); // mesmo com o cofre já mudado no disco...
  dispara(CHAVE_FREIO);
  dispara('minhaRotina:dados');
  assert.equal(B.estaAberto(), true, '...só a chave do envelope (ou null) dispara a conferência');
  assert.equal(avisos.n, 0);
});

test('aba ja trancada nao avisa; devolver a funcao remove o ouvinte', async () => {
  const avisos = await preparar();
  B.trancar();
  falso.memoria.delete(TERAPIA);
  dispara(TERAPIA);
  assert.equal(avisos.n, 0);
  const antes = ouvintes.size;
  const parar = B.aoMudarPorFora(() => {});
  assert.equal(ouvintes.size, antes + 1);
  parar();
  assert.equal(ouvintes.size, antes);
});

test('a entrada vai para a tela do PIN com recado proprio, sem gravar nada', async () => {
  await preparar();
  ouvintes.clear(); // só o ouvinte da entrada, para o teste ficar claro
  const entrada = criarEntrada({ cofre: B });
  const r = await entrada.entrar(PIN);
  assert.equal(r.ok, true);
  assert.equal(entrada.obterEstado(), 'aberta');
  await A.trocarPin(PIN, PIN2);
  const antes = falso.getItem(TERAPIA);
  B.aoMudarPorFora(() => { assert.equal(entrada.trancarPorFora(), true); });
  dispara(TERAPIA);
  assert.equal(entrada.obterEstado(), 'trancada');
  assert.equal(entrada.obterRecado(), 'trancada-outra-aba');
  assert.equal(B.estaAberto(), false);
  assert.equal(falso.getItem(TERAPIA), antes, 'nada foi gravado nem apagado');
  assert.equal(entrada.trancarPorFora(), false, 'já trancada: nada a redesenhar');
});

test('a tela liga o aviso, tranca a troca do PIN e redesenha sem clique (leitura do código, D61)', () => {
  const tela = readFileSync(new URL('../app/js/telas/terapia.js', import.meta.url), 'utf8');
  // E2-F4-H1: o corpo virou a função aoCofreMudouPorFora, usada pelo evento e também pelo humor.
  assert.ok(tela.includes('cofre.aoMudarPorFora(aoCofreMudouPorFora)'), 'a tela escuta o evento');
  const i = tela.indexOf('function aoCofreMudouPorFora(');
  assert.ok(i > 0);
  const fim = tela.indexOf('\n  }', i); // fim da função
  const bloco = tela.slice(i, fim);
  assert.ok(bloco.includes('trocar.aoEsconder()'), 'descarta o PIN da troca em andamento');
  assert.ok(bloco.includes('entrada.trancarPorFora()'));
  assert.ok(bloco.includes('desenhar('), 'redesenha sozinha');
  const ui = readFileSync(new URL('../app/js/telas/terapia-entrar.js', import.meta.url), 'utf8');
  assert.ok(ui.includes("'trancada-outra-aba'"), 'a tela do PIN mostra o recado');
  const cofre = readFileSync(new URL('../app/js/terapia/cofre.js', import.meta.url), 'utf8');
  const f = cofre.slice(cofre.indexOf('export function aoMudarPorFora'), cofre.indexOf('// "Identidade" de um envelope'));
  assert.ok(!/console|localStorage\.(set|remove)Item|innerHTML/.test(f), 'sem console, sem gravar, sem innerHTML');
});

test('restaurar a cópia por fora (outra aba) tranca a aba aberta', async () => {
  const avisos = await preparar();
  // A aba A baixa a cópia, apaga tudo e restaura (envelope novo, outras fechaduras).
  // copia.js usa a instância PADRÃO do cofre: abre nela só para montar a cópia, e depois tranca.
  const padrao = await import('../app/js/terapia/cofre.js');
  padrao.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });
  await padrao.abrirComPin(PIN);
  const copia = JSON.parse(JSON.stringify(montarCopiaDaTerapia('2026-12-19')));
  padrao.trancar();
  A.trancar(); // restaurar só com o cofre trancado
  falso.memoria.clear();
  await A.restaurarCopia(copia, CODIGO, PIN2);
  dispara(TERAPIA);
  assert.equal(B.estaAberto(), false);
  assert.equal(avisos.n, 1);
});

test('trancarPorFora: false em esqueci e abrindo (nada muda); true em afastada e falha-gravacao', async () => {
  // esqueci: a entrada vai para "esqueci" e fica como está
  let e = criarEntrada({ cofre: B });
  e.irParaEsqueci();
  assert.equal(e.trancarPorFora(), false);
  assert.equal(e.obterEstado(), 'esqueci');
  assert.equal(e.obterRecado(), null);
  // abrindo: PIN sendo conferido (promessa ainda não resolvida)
  await preparar();
  B.trancar();
  e = criarEntrada({ cofre: B });
  const p = e.entrar(PIN);
  assert.equal(e.obterEstado(), 'abrindo');
  assert.equal(e.trancarPorFora(), false);
  assert.equal(e.obterEstado(), 'abrindo');
  assert.equal(e.obterRecado(), null);
  await p;
  // afastada: escondeu o app com a terapia aberta
  await e.afastar();
  assert.equal(e.obterEstado(), 'afastada');
  assert.equal(e.trancarPorFora(), true);
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(e.obterRecado(), 'trancada-outra-aba');
  // falha-gravacao: gravar o pendente falha e a terapia segue aberta
  await preparar();
  B.trancar();
  const f = criarEntrada({ cofre: B, obterPendente: () => ({ nota: 'x' }) });
  await f.entrar(PIN);
  falso.falharAoGravar = true;
  await f.trancarAgora();
  falso.falharAoGravar = false;
  assert.equal(f.obterEstado(), 'falha-gravacao');
  assert.equal(f.trancarPorFora(), true);
  assert.equal(f.obterRecado(), 'trancada-outra-aba');
});

test('criar o cofre do zero limpa o recado antigo (leitura do código da tela)', () => {
  const tela = readFileSync(new URL('../app/js/telas/terapia.js', import.meta.url), 'utf8');
  const i = tela.indexOf('criarCofre: async');
  assert.ok(i > 0 && tela.slice(i, i + 400).includes('entrada.limparRecado()'));
});
