// Testes das regras do fluxo de apagar (E2-F3-H3), sem tela e sem DOM.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso } from './auxiliar.js';

const falso = instalarLocalStorageFalso();
const cofre = await import('../app/js/terapia/cofre.js');
const { criarEntrada } = await import('../app/js/terapia/fluxo-entrar.js');
const { criarFreio, ERROS_ATE_ESPERAR } = await import('../app/js/terapia/freio.js');
const { criarFluxoApagar, palavraConfere, PALAVRA_APAGAR, TEXTOS_APAGAR, FRASE_COPIA } =
  await import('../app/js/terapia/fluxo-apagar.js');
cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });

// Cofre de mentira: conta quantas vezes apagou e pode demorar ou falhar.
function cofreFalso({ aberto = false, resultado = { ok: true }, demora = false } = {}) {
  const c = { aberto, chamadas: 0, resultado, libera: null };
  c.estaAberto = () => c.aberto;
  c.apagarTerapia = () => {
    c.chamadas++;
    if (!demora) return c.resultado;
    return new Promise((ok) => { c.libera = () => ok(c.resultado); });
  };
  return c;
}
const freioFalso = () => ({ zerou: 0, zerar() { this.zerou++; } });

test('a palavra: constante única, aceita minúsculas e espaços nas pontas, recusa o resto', () => {
  assert.equal(PALAVRA_APAGAR, 'APAGAR');
  assert.ok(TEXTOS_APAGAR.tituloConfirmar.includes(PALAVRA_APAGAR));
  assert.ok(TEXTOS_APAGAR.rotuloCampo.includes(PALAVRA_APAGAR));
  for (const ok of ['APAGAR', 'apagar', '  Apagar  ', '\tapagar\n']) assert.equal(palavraConfere(ok), true, ok);
  for (const ruim of ['', 'APAG', 'APAGARR', 'A PAGAR', 'apagar!', null, undefined, 42]) assert.equal(palavraConfere(ruim), false, String(ruim));
});

test('dois passos: sem passar pelo passo 2 nada apaga; palavra errada não apaga', async () => {
  const c = cofreFalso();
  const f = criarFluxoApagar({ cofre: c, freio: freioFalso() });
  assert.equal(f.obterPasso(), 'nenhum');
  assert.equal((await f.apagar(PALAVRA_APAGAR)).motivo, 'passo'); // nem começou
  assert.deepEqual(f.iniciar(), { ok: true });
  assert.equal(f.obterPasso(), 'aviso');
  assert.equal((await f.apagar(PALAVRA_APAGAR)).motivo, 'passo'); // passo 1 não apaga
  assert.equal(c.chamadas, 0);
  f.continuar();
  assert.equal(f.obterPasso(), 'confirmar');
  assert.equal((await f.apagar('apag')).motivo, 'palavra');
  assert.equal(c.chamadas, 0);
  assert.deepEqual(await f.apagar('  apagar '), { ok: true });
  assert.equal(c.chamadas, 1);
  assert.equal(f.obterPasso(), 'sucesso');
});

test('com o cofre aberto o fluxo nem começa', () => {
  const c = cofreFalso({ aberto: true });
  const f = criarFluxoApagar({ cofre: c });
  assert.deepEqual(f.iniciar(), { ok: false, motivo: 'aberto' });
  assert.equal(f.obterPasso(), 'nenhum');
});

test('clique duplo e chamadas simultâneas executam UMA vez só', async () => {
  const c = cofreFalso({ demora: true });
  const f = criarFluxoApagar({ cofre: c, freio: freioFalso() });
  f.iniciar(); f.continuar();
  const a = f.apagar('apagar');
  const b = f.apagar('apagar'); // 2º clique / Enter repetido, ainda sem a 1ª terminar
  const t = f.tentarDeNovo();
  assert.equal(f.obterPasso(), 'apagando');
  assert.deepEqual(await b, { ok: false, motivo: 'ocupado' });
  assert.deepEqual(await t, { ok: false, motivo: 'ocupado' });
  c.libera();
  assert.deepEqual(await a, { ok: true });
  assert.equal(c.chamadas, 1);
  // Durante "Apagando..." Voltar, sair e reiniciar não mexem.
  const c2 = cofreFalso({ demora: true });
  const f2 = criarFluxoApagar({ cofre: c2 });
  f2.iniciar(); f2.continuar();
  const p = f2.apagar('APAGAR');
  assert.equal(f2.voltar(), null);
  assert.equal(f2.sair(), false);
  f2.reiniciar();
  assert.equal(f2.obterPasso(), 'apagando');
  c2.libera(); await p;
});

test('voltar recua um passo sem apagar; do passo 1 vai à origem; sair e reiniciar não apagam', () => {
  const c = cofreFalso();
  const f = criarFluxoApagar({ cofre: c });
  f.iniciar(); f.continuar();
  assert.equal(f.voltar(), 'aviso');
  assert.equal(f.voltar(), 'origem');
  assert.equal(f.obterPasso(), 'nenhum');
  assert.equal(f.voltar(), null);
  f.iniciar(); f.continuar();
  f.reiniciar(); // escondeu o app, trocou de aba ou recarregou: volta ao passo 1
  assert.equal(f.obterPasso(), 'aviso');
  f.continuar();
  assert.equal(f.sair(), true); // "Não apagar"
  assert.equal(f.obterPasso(), 'nenhum');
  assert.equal(c.chamadas, 0);
});

test('falha: mensagem fixa, fica no apagar, Tentar de novo repete; sucesso zera o freio e avisa', async () => {
  const c = cofreFalso({ resultado: { ok: false, motivo: 'falha' } });
  const fr = freioFalso();
  let avisou = 0;
  const f = criarFluxoApagar({ cofre: c, freio: fr, aoApagado: () => { avisou++; } });
  f.iniciar(); f.continuar();
  assert.deepEqual(await f.apagar('apagar'), { ok: false, motivo: 'falha' });
  assert.equal(f.obterPasso(), 'falha');
  assert.equal(f.estaAtivo(), true);
  assert.equal(fr.zerou, 0); assert.equal(avisou, 0);
  assert.equal(f.voltar(), 'confirmar'); // Voltar recua ao passo 2, sem apagar
  assert.equal(c.chamadas, 1);
  // De novo na falha e repetir com sucesso.
  await f.apagar('apagar');
  c.resultado = { ok: true };
  assert.deepEqual(await f.tentarDeNovo(), { ok: true });
  assert.equal(f.obterPasso(), 'sucesso');
  assert.equal(fr.zerou, 1); assert.equal(avisou, 1);
  f.reiniciar(); // o recado de sucesso aparece uma vez só
  assert.equal(f.obterPasso(), 'nenhum');
});

test('cofre que LANÇA erro (inesperado) também vira falha fixa, sem detalhe', async () => {
  const c = cofreFalso();
  c.apagarTerapia = () => { throw new TypeError('texto da terapia que não pode vazar'); };
  const f = criarFluxoApagar({ cofre: c });
  f.iniciar(); f.continuar();
  const r = await f.apagar('apagar');
  assert.deepEqual(r, { ok: false, motivo: 'falha' });
  assert.ok(!JSON.stringify(r).includes('terapia que'));
});

test('de ponta a ponta com o cofre real: apaga a partir do "esqueci", entrada e freio voltam ao repouso', async () => {
  falso.memoria.clear(); cofre.trancar();
  await cofre.criarCofre({ pin: '482916', codigo: 'ABCDEFGHJKLMNPQRSTUVWXY2', dados: { n: 1 } });
  cofre.trancar();
  const freio = criarFreio({ armazenamento: falso });
  const entrada = criarEntrada({ cofre, freio });
  for (let i = 0; i < ERROS_ATE_ESPERAR; i++) await entrada.entrar('111222');
  assert.equal(entrada.verEspera().ok, false);
  entrada.irParaEsqueci();
  assert.equal(entrada.obterEstado(), 'esqueci');
  const f = criarFluxoApagar({ cofre, freio, aoApagado: () => entrada.aposApagar() });
  assert.deepEqual(f.iniciar(), { ok: true }); // pode apagar durante a espera: é a saída
  f.continuar();
  assert.deepEqual(await f.apagar('APAGAR'), { ok: true });
  assert.equal(entrada.obterEstado(), 'trancada');
  assert.equal(entrada.obterRecado(), null);
  assert.equal(entrada.verEspera().ok, true);
  assert.equal(cofre.estadoDoCofre(), 'nenhum');
  assert.deepEqual([...falso.memoria.keys()], []);
});

test('a frase sobre a cópia em arquivo fica em TEXTOS_APAGAR (E2-F3-H2): sugere guardar a cópia, sem "chega em breve"', () => {
  assert.equal(FRASE_COPIA, 'Se você tiver uma cópia da terapia, guarde-a antes de apagar.');
  assert.equal(TEXTOS_APAGAR.fraseCopia, FRASE_COPIA);
  assert.ok(!/em breve|guarde nada|ainda não guarde/.test(FRASE_COPIA));
  assert.equal(TEXTOS_APAGAR.copiaAntiga, 'Uma cópia antiga continua abrindo com o código antigo, mesmo depois de apagar aqui.');
  assert.equal(TEXTOS_APAGAR.restaurarCopia, 'Restaurar uma cópia');
  assert.match(TEXTOS_APAGAR.sucessoApoio, /uma cópia em arquivo antiga continua abrindo com o código antigo/);
});

test('apagar a partir da espera do freio: nenhum cronômetro fica pendente e o recado é nulo', async () => {
  falso.memoria.clear(); cofre.trancar();
  await cofre.criarCofre({ pin: '482916', codigo: 'ABCDEFGHJKLMNPQRSTUVWXY2', dados: { n: 1 } });
  cofre.trancar();
  // Relógio injetado: guarda os cronômetros ainda vivos (agendados e não cancelados nem disparados).
  let agora = 1_000_000;
  let proximo = 1;
  const pendentes = new Map();
  const relogio = {
    agora: () => agora,
    agendar: (f, ms) => { const id = proximo++; pendentes.set(id, { f, ms }); return id; },
    cancelar: (id) => { pendentes.delete(id); },
  };
  const freio = criarFreio({ armazenamento: falso, agora: () => agora });
  const entrada = criarEntrada({ cofre, freio, relogio });
  for (let i = 0; i < ERROS_ATE_ESPERAR; i++) await entrada.entrar('111222');
  assert.equal(entrada.verEspera().ok, false); // está na espera do freio
  entrada.irParaEsqueci();
  const f = criarFluxoApagar({ cofre, freio, aoApagado: () => entrada.aposApagar() });
  f.iniciar();
  f.continuar();
  assert.deepEqual(await f.apagar('APAGAR'), { ok: true });
  assert.equal(pendentes.size, 0, 'nenhum cronômetro pendente');
  assert.equal(entrada.obterRecado(), null);
  assert.equal(entrada.obterEstado(), 'trancada');
});
