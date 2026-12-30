// E2-F4-H1: o que acontece com um pendente de verdade (a nota do humor) ao trancar.
// Cobre os caminhos do fluxo-entrar: esconder, tempo, botão, falha de gravação, cofre-mudou no meio,
// trancado por fora, e o aviso do humor ('guardado' | 'nao-guardado' | null) separado do recado.
// O pendente é { dia, nota } e vive só em memória. Dados FICTÍCIOS.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso, TERAPIA } from './auxiliar.js';
import { criarRelogioFalso } from './auxiliar-tempo.js';

const falso = instalarLocalStorageFalso();
const A = await import('../app/js/terapia/cofre.js');
const B = await import('../app/js/terapia/cofre.js?aba=B');
const { criarEntrada } = await import('../app/js/terapia/fluxo-entrar.js');
const { TEMPO_FORA_MS, TEMPO_PARADA_MS } = await import('../app/js/terapia/bloqueio-tempo.js');
A.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });
B.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });
const PIN = '482916';
const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXY2';

// Cofre de mentira (aberto) e um "humor" de mentira com pendente em memória.
function montar({ falharAoGravar = null, aberto = () => true } = {}) {
  const rel = criarRelogioFalso();
  const estado = { pendente: { dia: '2026-12-26', nota: 4 }, gravados: [], descartes: 0, trancadas: 0 };
  const cofre = {
    abrirComPin: async () => {},
    trancar: () => { estado.trancadas++; },
    estaAberto: () => aberto(),
    gravarDados: async () => {},
  };
  const entrada = criarEntrada({
    cofre,
    obterPendente: () => estado.pendente,
    gravarPendente: async (p) => {
      const e = falharAoGravar && falharAoGravar();
      if (e) throw e;
      estado.gravados.push(p);
      estado.pendente = null; // como o fluxo do humor: some quando grava
    },
    aoDescartar: () => { estado.descartes++; estado.pendente = null; },
    relogio: { agora: rel.agora, agendar: rel.agendar, cancelar: rel.cancelar },
  });
  return { entrada, estado, rel, cofre };
}
const erro = (codigo) => Object.assign(new Error('detalhe secreto'), { name: 'ErroCofre', codigo });

async function aberta(opcoes) {
  const m = montar(opcoes);
  assert.deepEqual(await m.entrada.entrar(PIN), { ok: true });
  return m;
}

test('botão "Trancar agora" grava o pendente e o aviso é "guardado" (sem mexer no recado)', async () => {
  const { entrada, estado } = await aberta();
  assert.deepEqual(await entrada.trancarAgora(), { ok: true });
  assert.deepEqual(estado.gravados, [{ dia: '2026-12-26', nota: 4 }]);
  assert.equal(entrada.obterEstado(), 'trancada');
  assert.equal(entrada.obterRecado(), null);
  assert.equal(entrada.obterAvisoHumor(), 'guardado');
  assert.equal(estado.descartes, 1);
});

test('sem pendente: nenhum aviso de humor, em nenhum caminho', async () => {
  const { entrada, estado } = await aberta();
  estado.pendente = null;
  await entrada.trancarAgora();
  assert.equal(entrada.obterAvisoHumor(), null);
  const m2 = await aberta();
  m2.estado.pendente = null;
  await m2.entrada.aoEsconder();
  assert.equal(m2.entrada.obterAvisoHumor(), null);
  assert.equal(m2.entrada.obterRecado(), 'trancada');
});

test('esconder o app (pagehide) grava e avisa "guardado"; o recado de sempre continua', async () => {
  const { entrada, estado } = await aberta();
  await entrada.aoEsconder();
  assert.equal(estado.gravados.length, 1);
  assert.equal(entrada.obterRecado(), 'trancada');
  assert.equal(entrada.obterAvisoHumor(), 'guardado');
});

test('esconder com falha ao gravar: tranca e avisa "nao-guardado"', async () => {
  const { entrada, estado } = await aberta({ falharAoGravar: () => erro('falha-gravar') });
  await entrada.aoEsconder();
  assert.equal(entrada.obterEstado(), 'trancada');
  assert.equal(entrada.obterRecado(), 'trancada-sem-salvar');
  assert.equal(entrada.obterAvisoHumor(), 'nao-guardado');
  assert.equal(estado.pendente, null, 'o pendente não sobrevive à chave');
});

test('tempo parado (10 min) grava, tranca e avisa "guardado"', async () => {
  const { entrada, estado, rel } = await aberta();
  rel.passar(TEMPO_PARADA_MS + 1000);
  await new Promise((r) => setImmediate(r)); // deixa a gravação assíncrona terminar
  assert.equal(entrada.obterEstado(), 'trancada');
  assert.equal(estado.gravados.length, 1);
  assert.equal(entrada.obterAvisoHumor(), 'guardado');
});

test('tempo parado com falha ao gravar: avisa "nao-guardado"', async () => {
  const { entrada, rel } = await aberta({ falharAoGravar: () => erro('falha-gravar') });
  rel.passar(TEMPO_PARADA_MS + 1000);
  await new Promise((r) => setImmediate(r));
  assert.equal(entrada.obterEstado(), 'trancada');
  assert.equal(entrada.obterAvisoHumor(), 'nao-guardado');
});

test('afastar grava e a chave fica; o aviso só aparece quando tranca de vez (voltar depois de 1 min)', async () => {
  const { entrada, estado, rel } = await aberta();
  await entrada.afastar();
  assert.equal(entrada.obterEstado(), 'afastada');
  assert.equal(estado.gravados.length, 1);
  assert.equal(entrada.obterAvisoHumor(), null, 'ainda não trancou de vez');
  rel.pular(TEMPO_FORA_MS + 1000);
  entrada.voltar();
  assert.equal(entrada.obterEstado(), 'trancada');
  assert.equal(entrada.obterAvisoHumor(), 'guardado');
});

test('afastar e voltar a tempo: segue aberta e sem aviso', async () => {
  const { entrada } = await aberta();
  await entrada.afastar();
  entrada.voltar();
  assert.equal(entrada.obterEstado(), 'aberta');
  assert.equal(entrada.obterAvisoHumor(), null);
});

test('afastar com falha ao gravar: tranca de vez e avisa "nao-guardado"', async () => {
  const { entrada } = await aberta({ falharAoGravar: () => erro('falha-gravar') });
  await entrada.afastar();
  assert.equal(entrada.obterEstado(), 'trancada');
  assert.equal(entrada.obterRecado(), 'trancada-sem-salvar');
  assert.equal(entrada.obterAvisoHumor(), 'nao-guardado');
});

test('botão com falha (cofre ainda aberto): continua aberta, pendente fica; "mesmo assim" tranca "nao-guardado"', async () => {
  const { entrada, estado } = await aberta({ falharAoGravar: () => erro('falha-gravar') });
  assert.deepEqual(await entrada.trancarAgora(), { ok: false, motivo: 'gravacao' });
  assert.equal(entrada.obterEstado(), 'falha-gravacao');
  assert.deepEqual(estado.pendente, { dia: '2026-12-26', nota: 4 }, 'nada se perde');
  assert.equal(estado.descartes, 0);
  entrada.trancarMesmoAssim();
  assert.equal(entrada.obterEstado(), 'trancada');
  assert.equal(entrada.obterAvisoHumor(), 'nao-guardado');
  assert.equal(estado.descartes, 1);
});

test('botão com falha e depois "tentar de novo" dá certo: aviso "guardado"', async () => {
  let falha = true;
  const m = montar({ falharAoGravar: () => (falha ? erro('falha-gravar') : null) });
  await m.entrada.entrar(PIN);
  await m.entrada.trancarAgora();
  falha = false;
  assert.deepEqual(await m.entrada.trancarAgora(), { ok: true });
  assert.equal(m.entrada.obterAvisoHumor(), 'guardado');
});

test('cofre-mudou no meio do botão: o cofre já trancou sozinho, então tranca de vez e avisa "nao-guardado"', async () => {
  let aberto = true;
  const m = montar({ aberto: () => aberto, falharAoGravar: () => { aberto = false; return erro('cofre-mudou'); } });
  await m.entrada.entrar(PIN);
  const r = await m.entrada.trancarAgora();
  assert.deepEqual(r, { ok: false, motivo: 'trancou' });
  assert.equal(m.entrada.obterEstado(), 'trancada', 'não fica em "falha-gravacao" dizendo que continua aberta');
  assert.equal(m.entrada.obterRecado(), 'trancada-outra-aba');
  assert.equal(m.entrada.obterAvisoHumor(), 'nao-guardado');
  assert.equal(m.estado.pendente, null);
});

test('trancado por fora (outra aba mudou o cofre) com pendente: "nao-guardado", nada é gravado', async () => {
  const { entrada, estado } = await aberta();
  assert.equal(entrada.trancarPorFora(), true);
  assert.equal(entrada.obterRecado(), 'trancada-outra-aba');
  assert.equal(entrada.obterAvisoHumor(), 'nao-guardado');
  assert.equal(estado.gravados.length, 0);
  assert.equal(estado.pendente, null);
});

test('trancarJa (volta do cache) com pendente: "nao-guardado"', async () => {
  const { entrada } = await aberta();
  entrada.trancarJa();
  assert.equal(entrada.obterAvisoHumor(), 'nao-guardado');
});

test('trancar por fora no meio da gravação de sair: o aviso "nao-guardado" não é apagado', async () => {
  let soltar;
  const m = montar();
  // A gravação fica presa até o teste soltar.
  const entrada = criarEntrada({
    cofre: m.cofre,
    obterPendente: () => m.estado.pendente,
    gravarPendente: () => new Promise((_, rej) => { soltar = () => rej(erro('cofre-mudou')); }),
    aoDescartar: () => { m.estado.pendente = null; },
  });
  await entrada.entrar(PIN);
  const saindo = entrada.aoEsconder();
  entrada.trancarPorFora();
  assert.equal(entrada.obterAvisoHumor(), 'nao-guardado');
  soltar();
  await saindo;
  assert.equal(entrada.obterAvisoHumor(), 'nao-guardado');
});

test('limparRecado e entrar de novo apagam o aviso do humor', async () => {
  const { entrada } = await aberta({ falharAoGravar: () => erro('falha-gravar') });
  await entrada.aoEsconder();
  assert.equal(entrada.obterAvisoHumor(), 'nao-guardado');
  entrada.limparRecado();
  assert.equal(entrada.obterAvisoHumor(), null);
  const m = await aberta({ falharAoGravar: () => erro('falha-gravar') });
  await m.entrada.aoEsconder();
  assert.deepEqual(await m.entrada.entrar(PIN), { ok: true });
  assert.equal(m.entrada.obterAvisoHumor(), null);
});

test('PIN trocado em outra aba com pendente: tranca com o recado do PIN e "nao-guardado" à parte', async () => {
  const { entrada } = await aberta({ aberto: () => false });
  const r = entrada.aposTrocarPin();
  assert.deepEqual(r, { ok: true, trancou: true });
  assert.equal(entrada.obterRecado(), 'pin-trocado-trancou', 'o recado principal não é apagado');
  assert.equal(entrada.obterAvisoHumor(), 'nao-guardado');
});

test('avisarJaExiste e aposApagar descartam o pendente', async () => {
  const a = await aberta();
  a.entrada.avisarJaExiste();
  assert.equal(a.estado.descartes, 1);
  assert.equal(a.entrada.obterRecado(), 'ja-existe');
  const b = await aberta();
  b.entrada.aposApagar();
  assert.equal(b.estado.descartes, 1);
  assert.equal(b.estado.pendente, null);
});

test('padrão antigo continua: sem gravarPendente, o pendente vai a cofre.gravarDados', async () => {
  const dados = [];
  const cofre = { abrirComPin: async () => {}, trancar() {}, estaAberto: () => true, gravarDados: async (d) => { dados.push(d); } };
  const entrada = criarEntrada({ cofre, obterPendente: () => ({ nota: 'texto' }) });
  await entrada.entrar(PIN);
  await entrada.trancarAgora();
  assert.deepEqual(dados, [{ nota: 'texto' }]);
  assert.equal(entrada.obterAvisoHumor(), 'guardado');
});

test('com o cofre de verdade: outra aba apaga e recria, "Trancar agora" com pendente não sobrescreve nada', async () => {
  falso.memoria.clear();
  A.trancar(); B.trancar();
  await A.criarCofre({ pin: PIN, codigo: CODIGO, dados: {} });
  A.trancar();
  const pendente = { dia: '2026-12-26', nota: 3 };
  const entrada = criarEntrada({
    cofre: A,
    obterPendente: () => pendente,
    gravarPendente: async (p) => A.gravarDados({ versao: 1, dias: { [p.dia]: { humor: p.nota } } }),
  });
  await entrada.entrar(PIN);
  B.trancar();
  B.apagarTerapia();
  await B.criarCofre({ pin: '905817', codigo: 'ZZZZZZZZZZZZZZZZZZZZZZZZ', dados: { cofre: 'novo' } });
  const textoNovo = falso.getItem(TERAPIA);
  assert.deepEqual(await entrada.trancarAgora(), { ok: false, motivo: 'trancou' });
  assert.equal(falso.getItem(TERAPIA), textoNovo);
  assert.equal(entrada.obterAvisoHumor(), 'nao-guardado');
  assert.equal(entrada.obterEstado(), 'trancada');
});

test('voltar antes de 1 min: trancar depois com marcação nova diz "nao-guardado" (não herda o "gravou" do afastar)', async () => {
  const { entrada, estado } = await aberta({});
  await entrada.afastar();
  entrada.voltar();
  estado.pendente = { dia: '2026-12-26', nota: 2 }; // marca outra nota e não guarda
  entrada.trancarMesmoAssim();
  assert.equal(entrada.obterAvisoHumor(), 'nao-guardado');
});

test('voltar antes de 1 min e trancar por fora sem nada marcado: nenhuma frase sobre humor', async () => {
  const { entrada } = await aberta();
  await entrada.afastar();
  entrada.voltar();
  entrada.trancarPorFora();
  assert.equal(entrada.obterAvisoHumor(), null);
});

test('cofre muda durante o esconder: o "nao-guardado" e o recado não são trocados quando a gravação termina', async () => {
  let soltar;
  const m = montar();
  // A gravação do esconder espera a do "Guardar" e termina SEM erro (o pendente já foi descartado).
  const entrada = criarEntrada({
    cofre: m.cofre,
    obterPendente: () => m.estado.pendente,
    gravarPendente: () => new Promise((ok) => { soltar = ok; }),
    aoDescartar: () => { m.estado.descartes++; m.estado.pendente = null; },
  });
  await entrada.entrar(PIN);
  const saindo = entrada.aoEsconder();
  entrada.trancarPorFora(); // o "Guardar" falhou com cofre-mudou
  soltar();
  await saindo;
  assert.equal(entrada.obterAvisoHumor(), 'nao-guardado');
  assert.equal(entrada.obterRecado(), 'trancada-outra-aba');
  assert.equal(m.estado.descartes, 1);
});

test('aposApagar não deixa aviso de humor para a tela do PIN', async () => {
  const { entrada } = await aberta();
  entrada.aposApagar();
  assert.equal(entrada.obterAvisoHumor(), null);
});
